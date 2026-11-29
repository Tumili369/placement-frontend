import { z } from 'zod';

export const createProblemSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters'),
  platform: z.enum(['LeetCode', 'HackerRank', 'Striver', 'Other'], {
    errorMap: () => ({ message: 'Platform must be LeetCode, HackerRank, Striver, or Other' })
  }),
  problem_url: z.string().trim().url('Must be a valid URL'),
  external_id: z.string().trim().optional(),
  difficulty: z.enum(['Easy', 'Medium', 'Hard'], {
    errorMap: () => ({ message: 'Difficulty must be Easy, Medium, or Hard' })
  }),
  description: z.string().trim().optional(),
  topic_ids: z.array(z.string().uuid('Invalid topic ID')).min(1, 'Select at least one topic')
});

export const updateProblemSchema = createProblemSchema.partial();

export const upsertAttemptSchema = z.object({
  problem_id: z.string().uuid('Invalid problem ID'),
  language: z.enum(['Java', 'Python'], {
    errorMap: () => ({ message: 'Language must be Java or Python' })
  }),
  status: z.enum(['Not Started', 'In Progress', 'Solved', 'Needs Revision']),
  attempt_count: z.number().int().min(0).default(1),
  time_taken_minutes: z.number().int().min(0).default(0),
  needs_revision: z.boolean().default(false)
});
