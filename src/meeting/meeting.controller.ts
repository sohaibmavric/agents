import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { MeetingService } from './meeting.service';
import { ScheduleMeetingDto } from './dto/schedule-meeting.dto';
import { MeetingResponseDto } from './dto/meeting-response.dto';

@ApiTags('meetings')
@Controller({ path: 'meetings', version: '1' })
export class MeetingController {
  constructor(private readonly meetingService: MeetingService) {}

  @Post('schedule')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Schedule a Google Meet via natural language' })
  schedule(@Body() dto: ScheduleMeetingDto): Promise<MeetingResponseDto> {
    return this.meetingService.schedule(dto.message, dto.timezone);
  }
}
