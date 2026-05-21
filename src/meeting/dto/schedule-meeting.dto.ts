import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsTimeZone, IsOptional, MinLength } from 'class-validator';

export class ScheduleMeetingDto {
  @ApiProperty({
    example: 'Schedule a team sync tomorrow at 2pm with alice@example.com and bob@example.com',
  })
  @IsString()
  @MinLength(5)
  message: string;

  @ApiPropertyOptional({
    example: 'Asia/Karachi',
    default: 'Asia/Karachi',
    description: 'IANA timezone name. Defaults to Asia/Karachi if omitted.',
  })
  @IsOptional()
  @IsTimeZone()
  timezone?: string;
}
