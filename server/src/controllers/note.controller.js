import { query } from '../config/db.js';
import { upsertNoteSchema, updateNoteSchema } from '../validators/note.validator.js';

export const getNotes = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { problemId, language, needsRevision, search } = req.query;

    let queryText = `
      SELECT 
        n.id,
        n.user_id,
        n.problem_id,
        n.language,
        n.approach,
        n.mistakes,
        n.complexity_time,
        n.complexity_space,
        n.revision_notes,
        n.created_at,
        n.updated_at,
        p.title as problem_title,
        p.platform,
        p.problem_url,
        p.difficulty,
        COALESCE(a.status, 'Not Started') as attempt_status,
        COALESCE(a.needs_revision, false) as needs_revision
      FROM problem_notes n
      JOIN problems p ON n.problem_id = p.id
      LEFT JOIN problem_attempts a 
        ON n.problem_id = a.problem_id 
        AND n.user_id = a.user_id 
        AND n.language = a.language
      WHERE n.user_id = $1
    `;
    const queryParams = [userId];
    let paramIndex = 2;

    if (problemId) {
      queryText += ` AND n.problem_id = $${paramIndex}`;
      queryParams.push(problemId);
      paramIndex++;
    }

    if (language && language !== 'All') {
      queryText += ` AND n.language = $${paramIndex}`;
      queryParams.push(language);
      paramIndex++;
    }

    if (needsRevision === 'true') {
      queryText += ` AND a.needs_revision = true`;
    }

    if (search) {
      queryText += ` AND (p.title ILIKE $${paramIndex} OR n.approach ILIKE $${paramIndex} OR n.mistakes ILIKE $${paramIndex} OR n.revision_notes ILIKE $${paramIndex})`;
      queryParams.push(`%${search}%`);
      paramIndex++;
    }

    queryText += ` ORDER BY n.updated_at DESC`;

    const result = await query(queryText, queryParams);

    res.status(200).json({
      success: true,
      count: result.rowCount,
      notes: result.rows
    });
  } catch (error) {
    next(error);
  }
};

export const upsertNote = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const validatedData = upsertNoteSchema.parse(req.body);
    const {
      problem_id,
      language,
      approach,
      mistakes,
      complexity_time,
      complexity_space,
      revision_notes,
      needs_revision
    } = validatedData;

    // 1. Upsert Note
    const noteResult = await query(
      `INSERT INTO problem_notes (
         user_id,
         problem_id,
         language,
         approach,
         mistakes,
         complexity_time,
         complexity_space,
         revision_notes,
         updated_at
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP)
       ON CONFLICT (user_id, problem_id, language)
       DO UPDATE SET
         approach = EXCLUDED.approach,
         mistakes = EXCLUDED.mistakes,
         complexity_time = EXCLUDED.complexity_time,
         complexity_space = EXCLUDED.complexity_space,
         revision_notes = EXCLUDED.revision_notes,
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [
        userId,
        problem_id,
        language,
        approach || null,
        mistakes || null,
        complexity_time || null,
        complexity_space || null,
        revision_notes || null
      ]
    );

    // 2. If needs_revision was passed, sync it to problem_attempts
    if (needs_revision !== undefined) {
      await query(
        `INSERT INTO problem_attempts (user_id, problem_id, language, needs_revision)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, problem_id, language)
         DO UPDATE SET needs_revision = EXCLUDED.needs_revision`,
        [userId, problem_id, language, needs_revision]
      );
    }

    res.status(200).json({
      success: true,
      message: 'Note saved successfully',
      note: noteResult.rows[0]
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

export const updateNote = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const validatedData = updateNoteSchema.parse(req.body);
    const {
      approach,
      mistakes,
      complexity_time,
      complexity_space,
      revision_notes
    } = validatedData;

    const result = await query(
      `UPDATE problem_notes
       SET approach = COALESCE($1, approach),
           mistakes = COALESCE($2, mistakes),
           complexity_time = COALESCE($3, complexity_time),
           complexity_space = COALESCE($4, complexity_space),
           revision_notes = COALESCE($5, revision_notes),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6 AND user_id = $7
       RETURNING *`,
      [
        approach || null,
        mistakes || null,
        complexity_time || null,
        complexity_space || null,
        revision_notes || null,
        id,
        userId
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Note not found or unauthorized' });
    }

    res.status(200).json({
      success: true,
      message: 'Note updated successfully',
      note: result.rows[0]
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

export const deleteNote = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const result = await query(
      'DELETE FROM problem_notes WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Note not found or unauthorized' });
    }

    res.status(200).json({
      success: true,
      message: 'Note deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
