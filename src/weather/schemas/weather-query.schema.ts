import { z } from 'zod/v3';

export const weatherQuerySchema = z.object({
  message: z
    .string({ required_error: 'message is required' })
    .min(3, 'message must be at least 3 characters')
    .max(500, 'message must not exceed 500 characters')
    .describe('Natural language weather query, e.g. "What is the weather in Lahore and London?"'),
});

export type WeatherQuery = z.infer<typeof weatherQuerySchema>;
