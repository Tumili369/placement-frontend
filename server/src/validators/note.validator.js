import { z } from 'zod';

export const upsertNoteSchema = z.object({
  problem_id: z.string().uuid('Invalid problem ID'),
  language: z.enum(['Java', 'Python'], {
    errorMap: () => ({ message: 'Language must be Java or Python' })
  }),
  approach: z.string().trim().optional(),
  mistakes: z.string().trim().optional(),
  complexity_time: z.string().trim().max(50).optional(),
  complexity_space: z.string().trim().max(50).optional(),
  revision_notes: z.string().trim().optional(),
  needs_revision: z.boolean().optional()
});

export const updateNoteSchema = upsertNoteSchema.partial();
