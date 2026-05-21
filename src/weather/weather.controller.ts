import { Body, Controller, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { WeatherService } from './weather.service';
import { ZodValidationPipe } from './pipes/zod-validation.pipe';
import { weatherQuerySchema, WeatherQuery } from './schemas/weather-query.schema';

@ApiTags('weather-demo')
@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Post('chat')
  @ApiOperation({
    summary: 'Chat Completion (no tools)',
    description: 'Plain LLM call — no real-time data, model admits it cannot fetch weather.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'What is the weather like in Lahore?' },
      },
      required: ['message'],
    },
  })
  chat(@Body(new ZodValidationPipe(weatherQuerySchema)) { message }: WeatherQuery) {
    return this.weatherService.chatCompletion(message);
  }

  @Post('agent')
  @ApiOperation({
    summary: 'Agent (with weather tool)',
    description: 'Agent calls get_current_weather per city → fetches live data → structured output.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Compare weather in Lahore and London',
        },
      },
      required: ['message'],
    },
  })
  agent(@Body(new ZodValidationPipe(weatherQuerySchema)) { message }: WeatherQuery) {
    return this.weatherService.agent(message);
  }
}
