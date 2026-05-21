import { Agent } from '@openai/agents';
import { weatherTool } from '../tools/weather.tool';
import { weatherResultsSchema } from '../schemas/weather-output.schema';
import { weatherInputGuardrail } from '../guardrails/weather-input.guardrail';
import { weatherOutputGuardrail } from '../guardrails/weather-output.guardrail';

export const weatherAgent = new Agent({
  name: 'Weather Agent',
  model: 'gpt-4.1',
  instructions: `You are a weather assistant with access to real-time data.

Extract every city mentioned in the user's message. Call get_current_weather once per city — in parallel if possible.
Populate the results array with one entry per city, in the order they were mentioned.
The summary field for each entry should be a friendly 1-2 sentence description of conditions in that city.`,
  tools: [weatherTool],
  outputType: weatherResultsSchema,
  inputGuardrails: [weatherInputGuardrail],
  outputGuardrails: [weatherOutputGuardrail],
});
