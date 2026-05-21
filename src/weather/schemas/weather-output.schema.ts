import { z } from 'zod/v3';

export const weatherOutputSchema = z.object({
  city: z.string().describe('Full city name with country'),
  temperature_c: z.number().describe('Current temperature in Celsius'),
  condition: z.string().describe('Weather condition, e.g. "Clear sky" or "Moderate rain"'),
  humidity_pct: z.number().describe('Relative humidity as a percentage 0-100'),
  wind_speed_mph: z.number().describe('Wind speed in mph'),
  summary: z.string().describe('Friendly 1-2 sentence description of current conditions'),
});

export type WeatherOutput = z.infer<typeof weatherOutputSchema>;

export const weatherResultsSchema = z.object({
  results: z.array(weatherOutputSchema).describe('Weather data for each requested city'),
});

export type WeatherResults = z.infer<typeof weatherResultsSchema>;
