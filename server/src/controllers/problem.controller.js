import pool, { query } from '../config/db.js';
import {
  createProblemSchema,
  updateProblemSchema,
  upsertAttemptSchema
} from '../validators/problem.validator.js';

export const getProblems = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const {
      search,
      platform,
      difficulty,
      topicId,
      status,
      language,
      needsRevision,
      sort
    } = req.query;

    let queryText = `
      SELECT 
        p.id,
        p.title,
        p.platform,
        p.problem_url,
        p.external_id,
        p.difficulty,
        p.description,
        p.created_at,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object('id', t.id, 'name', t.name, 'category', t.category)
          ) FILTER (WHERE t.id IS NOT NULL), '[]'
        ) as topics,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object(
              'id', a.id,
              'language', a.language,
              'status', a.status,
              'attempt_count', a.attempt_count,
              'time_taken_minutes', a.time_taken_minutes,
              'solved_at', a.solved_at,
              'needs_revision', a.needs_revision
            )
          ) FILTER (WHERE a.id IS NOT NULL), '[]'
        ) as attempts
      FROM problems p
      LEFT JOIN problem_topics pt ON p.id = pt.problem_id
      LEFT JOIN topics t ON pt.topic_id = t.id
      LEFT JOIN problem_attempts a ON p.id = a.problem_id AND a.user_id = $1
      WHERE 1=1
    `;

    const queryParams = [userId];
    let paramIndex = 2;

    if (search) {
      queryText += ` AND (p.title ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex})`;
      queryParams.push(`%${search}%`);
      paramIndex++;
    }

    if (platform && platform !== 'All') {
      queryText += ` AND p.platform = $${paramIndex}`;
      queryParams.push(platform);
      paramIndex++;
    }

    if (difficulty && difficulty !== 'All') {
      queryText += ` AND p.difficulty = $${paramIndex}`;
      queryParams.push(difficulty);
      paramIndex++;
    }

    if (topicId && topicId !== 'All') {
      queryText += ` AND pt.topic_id = $${paramIndex}`;
      queryParams.push(topicId);
      paramIndex++;
    }

    queryText += ` GROUP BY p.id`;

    // Having filters for aggregate attempt fields (status, language, needsRevision)
    const havingClauses = [];
    if (status && status !== 'All') {
      if (language && language !== 'All') {
        havingClauses.push(
          `bool_or(a.status = $${paramIndex} AND a.language = $${paramIndex + 1})`
        );
        queryParams.push(status, language);
        paramIndex += 2;
      } else {
        havingClauses.push(`bool_or(a.status = $${paramIndex})`);
        queryParams.push(status);
        paramIndex++;
      }
    }

    if (needsRevision === 'true') {
      havingClauses.push(`bool_or(a.needs_revision = true)`);
    }

    if (havingClauses.length > 0) {
      queryText += ` HAVING ${havingClauses.join(' AND ')}`;
    }

    // Sort order
    if (sort === 'title_asc') {
      queryText += ` ORDER BY p.title ASC`;
    } else if (sort === 'title_desc') {
      queryText += ` ORDER BY p.title DESC`;
    } else if (sort === 'difficulty') {
      queryText += ` ORDER BY CASE p.difficulty WHEN 'Easy' THEN 1 WHEN 'Medium' THEN 2 WHEN 'Hard' THEN 3 ELSE 4 END ASC`;
    } else {
      queryText += ` ORDER BY p.created_at DESC`;
    }

    const result = await query(queryText, queryParams);

    res.status(200).json({
      success: true,
      count: result.rowCount,
      problems: result.rows
    });
  } catch (error) {
    next(error);
  }
};

export const getProblemById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const problemResult = await query(
      `SELECT 
        p.*,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object('id', t.id, 'name', t.name, 'category', t.category)
          ) FILTER (WHERE t.id IS NOT NULL), '[]'
        ) as topics
       FROM problems p
       LEFT JOIN problem_topics pt ON p.id = pt.problem_id
       LEFT JOIN topics t ON pt.topic_id = t.id
       WHERE p.id = $1
       GROUP BY p.id`,
      [id]
    );

    if (problemResult.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }

    const attemptsResult = await query(
      `SELECT * FROM problem_attempts WHERE problem_id = $1 AND user_id = $2`,
      [id, userId]
    );

    const notesResult = await query(
      `SELECT * FROM problem_notes WHERE problem_id = $1 AND user_id = $2`,
      [id, userId]
    );

    res.status(200).json({
      success: true,
      problem: problemResult.rows[0],
      attempts: attemptsResult.rows,
      notes: notesResult.rows
    });
  } catch (error) {
    next(error);
  }
};

export const createProblem = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const validatedData = createProblemSchema.parse(req.body);
    const {
      title,
      platform,
      problem_url,
      external_id,
      difficulty,
      description,
      topic_ids
    } = validatedData;

    await client.query('BEGIN');

    const problemInsert = await client.query(
      `INSERT INTO problems (title, platform, problem_url, external_id, difficulty, description)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [title, platform, problem_url, external_id || null, difficulty, description || null]
    );

    const problem = problemInsert.rows[0];

    // Link topics in problem_topics table
    for (const topicId of topic_ids) {
      await client.query(
        `INSERT INTO problem_topics (problem_id, topic_id)
         VALUES ($1, $2)
         ON CONFLICT DO NOTHING`,
        [problem.id, topicId]
      );
    }

    await client.query('COMMIT');

    res.status(201).json({
      success: true,
      message: 'Problem added successfully',
      problem
    });
  } catch (error) {
    await client.query('ROLLBACK');
    if (error.name === 'ZodError') {
      return res.status(400).json({
        success: false,
        message: error.errors[0]?.message || 'Validation error'
      });
    }
    next(error);
  } finally {
    client.release();
  }
};

export const updateProblem = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const validatedData = updateProblemSchema.parse(req.body);
    const {
      title,
      platform,
      problem_url,
      external_id,
      difficulty,
      description,
      topic_ids
    } = validatedData;

    await client.query('BEGIN');

    const updateResult = await client.query(
      `UPDATE problems
       SET title = COALESCE($1, title),
           platform = COALESCE($2, platform),
           problem_url = COALESCE($3, problem_url),
           external_id = COALESCE($4, external_id),
           difficulty = COALESCE($5, difficulty),
           description = COALESCE($6, description)
       WHERE id = $7
       RETURNING *`,
      [title, platform, problem_url, external_id, difficulty, description, id]
    );

    if (updateResult.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }

    if (topic_ids && Array.isArray(topic_ids)) {
      await client.query('DELETE FROM problem_topics WHERE problem_id = $1', [id]);
      for (const topicId of topic_ids) {
        await client.query(
          `INSERT INTO problem_topics (problem_id, topic_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
          [id, topicId]
        );
      }
    }

    await client.query('COMMIT');

    res.status(200).json({
      success: true,
      message: 'Problem updated successfully',
      problem: updateResult.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    if (error.name === 'ZodError') {
      return res.status(400).json({
        success: false,
        message: error.errors[0]?.message || 'Validation error'
      });
    }
    next(error);
  } finally {
    client.release();
  }
};

export const deleteProblem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleteResult = await query('DELETE FROM problems WHERE id = $1 RETURNING id', [id]);
    if (deleteResult.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }
    res.status(200).json({
      success: true,
      message: 'Problem deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const upsertAttempt = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const validatedData = upsertAttemptSchema.parse(req.body);
    const {
      problem_id,
      language,
      status,
      attempt_count,
      time_taken_minutes,
      needs_revision
    } = validatedData;

    const solvedAt = status === 'Solved' ? new Date().toISOString() : null;

    const result = await query(
      `INSERT INTO problem_attempts (
         user_id,
         problem_id,
         language,
         status,
         attempt_count,
         time_taken_minutes,
         solved_at,
         needs_revision
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (user_id, problem_id, language)
       DO UPDATE SET
         status = EXCLUDED.status,
         attempt_count = EXCLUDED.attempt_count,
         time_taken_minutes = EXCLUDED.time_taken_minutes,
         solved_at = CASE 
           WHEN EXCLUDED.status = 'Solved' AND problem_attempts.solved_at IS NULL THEN CURRENT_TIMESTAMP
           WHEN EXCLUDED.status != 'Solved' THEN NULL
           ELSE problem_attempts.solved_at
         END,
         needs_revision = EXCLUDED.needs_revision
       RETURNING *`,
      [
        userId,
        problem_id,
        language,
        status,
        attempt_count,
        time_taken_minutes,
        solvedAt,
        needs_revision
      ]
    );

    res.status(200).json({
      success: true,
      message: 'Attempt updated successfully',
      attempt: result.rows[0]
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        success: false,
        message: error.errors[0]?.message || 'Validation error'
      });
    }
    next(error);
  }
};
