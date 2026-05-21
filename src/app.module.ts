import { Module } from '@nestjs/common';
import { ConfigModule } from './config/config.module';
import { AuthModule } from './auth/auth.module';
import { MeetingModule } from './meeting/meeting.module';
import { SlackModule } from './slack/slack.module';
import { WeatherModule } from './weather/weather.module';

@Module({
  imports: [ConfigModule, AuthModule, MeetingModule, SlackModule, WeatherModule],
})
export class AppModule {}
