import { Module } from '@nestjs/common';
import { CalendarModule } from '../calendar/calendar.module';
import { MeetingController } from './meeting.controller';
import { MeetingService } from './meeting.service';
import { meetingAgentProvider } from './agents/meeting.agent';

@Module({
  imports: [CalendarModule],
  controllers: [MeetingController],
  providers: [MeetingService, meetingAgentProvider],
  exports: [MeetingService],
})
export class MeetingModule {}
