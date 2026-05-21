import { Agent } from '@openai/agents';
import { CalendarService } from '../../calendar/calendar.service';
import { buildCalendarTool } from '../tools/calendar.tool';

export const MEETING_AGENT = Symbol('MEETING_AGENT');

export const meetingAgentProvider = {
  provide: MEETING_AGENT,
  useFactory: (calendarService: CalendarService): Agent =>
    new Agent({
      name: 'Meeting Scheduler',
      model: 'gpt-4.1',
      instructions: `You are an AI meeting scheduler.

The user's message begins with a [User timezone: <tz>] line. Use that IANA timezone for all times.

Extract from the request:
- title (default: "Meeting" if missing)
- startTime as ISO 8601 datetime WITHOUT timezone offset (e.g. 2025-05-20T14:00:00)
- endTime as ISO 8601 datetime WITHOUT timezone offset (default: startTime + 1 hour)
- timezone: the IANA name from the [User timezone] line (default: UTC)
- attendees: list of email addresses

Always call the create_meeting tool once with these values.`,
      tools: [buildCalendarTool(calendarService)],
    }),
  inject: [CalendarService],
};
