import { tool } from "@openai/agents";
import { z } from "zod/v3";
import { CalendarService } from "../../calendar/calendar.service";

export function buildCalendarTool(calendarService: CalendarService) {
  return tool({
    name: "create_meeting",
    description:
      "Create a Google Calendar event with a Meet link and invite attendees.",
    parameters: z.object({
      title: z.string().describe("Meeting title"),
      startTime: z.string().describe("ISO 8601 start datetime without timezone offset"),
      endTime: z.string().describe("ISO 8601 end datetime without timezone offset"),
      timezone: z.string().describe("IANA timezone name, e.g. Asia/Karachi"),
      attendees: z
        .array(z.string())
        .max(20)
        .describe("Attendee email addresses"),
    }),
    execute: async ({ title, startTime, endTime, timezone, attendees }) => {
      const { eventId, meetingLink } = await calendarService.createEvent({
        title,
        startTime,
        endTime,
        timezone,
        attendees,
      });
      return `Meeting created successfully. Event ID: ${eventId}. Google Meet link: ${meetingLink ?? 'none'}. Attendees invited: ${attendees.join(', ') || 'none'}.`;
    },
  });
}
