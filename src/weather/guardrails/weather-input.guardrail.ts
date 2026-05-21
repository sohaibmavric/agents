import { InputGuardrail } from '@openai/agents';
import { z } from 'zod/v3';

const WEATHER_KEYWORDS = [
  'weather', 'temperature', 'forecast', 'climate', 'rain', 'snow', 'wind',
  'humid', 'sunny', 'cloudy', 'storm', 'hot', 'cold', 'warm', 'fog', 'drizzle',
];

const weatherTopicSchema = z.string().refine(
  (text) => WEATHER_KEYWORDS.some((kw) => text.toLowerCase().includes(kw)),
  { message: 'Query does not mention any weather-related topics' },
);

export const weatherInputGuardrail: InputGuardrail = {
  name: 'weather-topic-check',
  execute: async ({ input }) => {
    const text = typeof input === 'string' ? input : JSON.stringify(input);
    const result = weatherTopicSchema.safeParse(text);
    return {
      tripwireTriggered: !result.success,
      outputInfo: result.success
        ? 'Query is weather-related'
        : result.error.errors[0].message + `. Input: "${text.slice(0, 100)}"`,
    };
  },
};
