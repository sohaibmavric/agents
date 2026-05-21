import { Module } from '@nestjs/common';
import { SlackService } from './slack.service';
import { SlackListener } from './slack.listener';
import { MeetingModule } from '../meeting/meeting.module';

@Module({
  imports: [MeetingModule],
  providers: [SlackService, SlackListener],
  exports: [SlackService],
})
export class SlackModule {}
