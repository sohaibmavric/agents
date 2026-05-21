import { OutputGuardrail } from '@openai/agents';
import { z } from 'zod/v3';
import { weatherResultsSchema } from '../schemas/weather-output.schema';

const weatherResultsValidationSchema = weatherResultsSchema.superRefine(
  ({ results }, ctx) => {
    results.forEach((item, i) => {
      if (item.temperature_c < -100 || item.temperature_c > 70) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['results', i, 'temperature_c'],
          message: `${item.temperature_c} out of range [-100, 70]`,
        });
      }
      if (item.humidity_pct < 0 || item.humidity_pct > 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['results', i, 'humidity_pct'],
          message: `${item.humidity_pct} out of range [0, 100]`,
        });
      }
      if (item.wind_speed_mph < 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['results', i, 'wind_speed_mph'],
          message: `${item.wind_speed_mph} cannot be negative`,
        });
      }
    });
  },
);

export const weatherOutputGuardrail: OutputGuardrail<typeof weatherResultsSchema> = {
  name: 'weather-data-validity',
  execute: async ({ agentOutput }) => {
    const result = weatherResultsValidationSchema.safeParse(agentOutput);
    return {
      tripwireTriggered: !result.success,
      outputInfo: result.success
        ? 'All values within valid physical bounds'
        : result.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; '),
    };
  },
};
