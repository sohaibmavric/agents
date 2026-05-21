import { Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { googleConfig, openaiConfig, appConfig, slackConfig } from './app.config';
import { validate } from './env.validation';

@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      validate,
      load: [googleConfig, openaiConfig, appConfig, slackConfig],
    }),
  ],
})
export class ConfigModule {}
