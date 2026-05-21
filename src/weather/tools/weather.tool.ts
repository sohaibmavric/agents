import { tool } from "@openai/agents";
import { z } from "zod/v3";

const WMO_DESCRIPTIONS: Record<number, string> = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Foggy",
  48: "Icy fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  71: "Slight snow",
  73: "Moderate snow",
  75: "Heavy snow",
  80: "Slight showers",
  81: "Moderate showers",
  82: "Violent showers",
  95: "Thunderstorm",
  99: "Thunderstorm with hail",
};

const geocodeResponseSchema = z.object({
  results: z
    .array(
      z.object({
        name: z.string(),
        country: z.string(),
        latitude: z.number(),
        longitude: z.number(),
      }),
    )
    .optional(),
});

const forecastResponseSchema = z.object({
  current: z.object({
    temperature_2m: z.number(),
    relative_humidity_2m: z.number(),
    wind_speed_10m: z.number(),
    weathercode: z.number(),
  }),
});

async function geocode(city: string) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const raw = await fetch(url).then((r) => r.json());
  const data = geocodeResponseSchema.parse(raw);
  if (!data.results?.length) throw new Error(`City not found: ${city}`);
  const { name, country, latitude: lat, longitude: lon } = data.results[0];
  return { name, country, lat, lon };
}

async function fetchWeather(lat: number, lon: number) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weathercode&wind_speed_unit=mph&temperature_unit=celsius`;
  const raw = await fetch(url).then((r) => r.json());
  return forecastResponseSchema.parse(raw);
}

export const weatherTool = tool({
  name: "get_current_weather",
  description: "Fetch real-time weather for a city using Open-Meteo.",
  parameters: z.object({
    city: z.string().describe('City name, e.g. "Lahore" or "Karachi"'),
  }),
  execute: async ({ city }) => {
    const location = await geocode(city);
    const { current: c } = await fetchWeather(location.lat, location.lon);
    const condition =
      WMO_DESCRIPTIONS[c.weathercode] ?? `Code ${c.weathercode}`;
    return JSON.stringify({
      city: `${location.name}, ${location.country}`,
      temperature_c: c.temperature_2m,
      humidity_pct: c.relative_humidity_2m,
      wind_speed_mph: c.wind_speed_10m,
      condition,
    });

  },
});
