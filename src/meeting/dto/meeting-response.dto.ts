import { ApiProperty } from '@nestjs/swagger';

export class MeetingResponseDto {
  @ApiProperty({ example: 'Meeting scheduled successfully. Link: https://meet.google.com/xxx' })
  finalOutput: string;

  @ApiProperty({ example: 'Meeting Scheduler' })
  agentName: string;
}
