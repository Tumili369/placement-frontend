import { z } from 'zod';

export const createTaskSchema = z.object({
  title: z.string().trim().min(2, 'Task title must be at least 2 characters'),
  scheduled_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be formatted as YYYY-MM-DD').default(() => new Date().toISOString().split('T')[0]),
  target_minutes: z.number().int().min(5, 'Target duration must be at least 5 minutes').max(720, 'Target duration cannot exceed 12 hours').default(30)
});

export const updateTaskSchema = z.object({
  title: z.string().trim().min(2).optional(),
  scheduled_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  target_minutes: z.number().int().min(5).max(720).optional(),
  completed: z.boolean().optional()
});

export const createSessionSchema = z.object({
  session_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).default(() => new Date().toISOString().split('T')[0]),
  topic: z.string().trim().min(2, 'Topic is required'),
  duration_minutes: z.number().int().min(1, 'Duration must be at least 1 minute').max(1440, 'Cannot exceed 24 hours'),
  learning_summary: z.string().trim().optional(),
  difficulties: z.string().trim().optional()
});
