import { query } from '../config/db.js';
import {
  createTaskSchema,
  updateTaskSchema,
  createSessionSchema
} from '../validators/planner.validator.js';

// --- PLANNER TASKS CONTROLLERS ---

export const getTasks = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { date, startDate, endDate } = req.query;

    let queryText = `
      SELECT 
        id,
        user_id,
        title,
        TO_CHAR(scheduled_date, 'YYYY-MM-DD') as scheduled_date,
        target_minutes,
        completed,
        completed_at,
        created_at
      FROM planner_tasks
      WHERE user_id = $1
    `;
    const queryParams = [userId];

    if (date) {
      queryText += ` AND scheduled_date = $2`;
      queryParams.push(date);
    } else if (startDate && endDate) {
      queryText += ` AND scheduled_date BETWEEN $2 AND $3`;
      queryParams.push(startDate, endDate);
    }

    queryText += ` ORDER BY completed ASC, scheduled_date ASC, created_at DESC`;

    const result = await query(queryText, queryParams);

    res.status(200).json({
      success: true,
      count: result.rowCount,
      tasks: result.rows
    });
  } catch (error) {
    next(error);
  }
};

export const createTask = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const validatedData = createTaskSchema.parse(req.body);
    const { title, scheduled_date, target_minutes } = validatedData;

    const result = await query(
      `INSERT INTO planner_tasks (user_id, title, scheduled_date, target_minutes)
       VALUES ($1, $2, $3, $4)
       RETURNING 
         id,
         user_id,
         title,
         TO_CHAR(scheduled_date, 'YYYY-MM-DD') as scheduled_date,
         target_minutes,
         completed,
         completed_at,
         created_at`,
      [userId, title, scheduled_date, target_minutes]
    );

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task: result.rows[0]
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

export const updateTask = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const validatedData = updateTaskSchema.parse(req.body);
    const { title, scheduled_date, target_minutes, completed } = validatedData;

    let completedAt = undefined;
    if (completed === true) {
      completedAt = new Date().toISOString();
    } else if (completed === false) {
      completedAt = null;
    }

    const result = await query(
      `UPDATE planner_tasks
       SET title = COALESCE($1, title),
           scheduled_date = COALESCE($2, scheduled_date),
           target_minutes = COALESCE($3, target_minutes),
           completed = COALESCE($4, completed),
           completed_at = CASE 
             WHEN $5::text = 'SET_NULL' THEN NULL
             WHEN $5::text IS NOT NULL THEN $5::timestamptz
             ELSE completed_at
           END
       WHERE id = $6 AND user_id = $7
       RETURNING 
         id,
         user_id,
         title,
         TO_CHAR(scheduled_date, 'YYYY-MM-DD') as scheduled_date,
         target_minutes,
         completed,
         completed_at,
         created_at`,
      [
        title || null,
        scheduled_date || null,
        target_minutes || null,
        completed !== undefined ? completed : null,
        completedAt === null ? 'SET_NULL' : completedAt || null,
        id,
        userId
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Task not found or unauthorized' });
    }

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      task: result.rows[0]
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

export const deleteTask = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const result = await query(
      'DELETE FROM planner_tasks WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Task not found or unauthorized' });
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// --- STUDY SESSIONS CONTROLLERS ---

export const getSessions = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const result = await query(
      `SELECT 
        id,
        user_id,
        TO_CHAR(session_date, 'YYYY-MM-DD') as session_date,
        topic,
        duration_minutes,
        learning_summary,
        difficulties,
        created_at
       FROM study_sessions
       WHERE user_id = $1
       ORDER BY session_date DESC, created_at DESC`,
      [userId]
    );

    res.status(200).json({
      success: true,
      count: result.rowCount,
      sessions: result.rows
    });
  } catch (error) {
    next(error);
  }
};

export const createSession = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const validatedData = createSessionSchema.parse(req.body);
    const {
      session_date,
      topic,
      duration_minutes,
      learning_summary,
      difficulties
    } = validatedData;

    const result = await query(
      `INSERT INTO study_sessions (
         user_id,
         session_date,
         topic,
         duration_minutes,
         learning_summary,
         difficulties
       )
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING 
         id,
         user_id,
         TO_CHAR(session_date, 'YYYY-MM-DD') as session_date,
         topic,
         duration_minutes,
         learning_summary,
         difficulties,
         created_at`,
      [
        userId,
        session_date,
        topic,
        duration_minutes,
        learning_summary || null,
        difficulties || null
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Study session logged successfully',
      session: result.rows[0]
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

export const deleteSession = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const result = await query(
      'DELETE FROM study_sessions WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Session not found or unauthorized' });
    }

    res.status(200).json({
      success: true,
      message: 'Study session deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
