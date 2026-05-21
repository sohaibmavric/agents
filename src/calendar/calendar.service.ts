import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { google, calendar_v3 } from 'googleapis';

export interface CreateEventParams {
  title: string;
  startTime: string;
  endTime: string;
  timezone: string;
  attendees: string[];
}

export interface CreateEventResult {
  eventId: string;
  meetingLink: string | null | undefined;
}

@Injectable()
export class CalendarService {
  private readonly logger = new Logger(CalendarService.name);
  private readonly calendar: calendar_v3.Calendar;

  constructor(private readonly config: ConfigService) {
    const auth = new google.auth.OAuth2(
      config.getOrThrow<string>('google.clientId'),
      config.getOrThrow<string>('google.clientSecret'),
      config.getOrThrow<string>('google.redirectUri'),
    );
    auth.setCredentials({
      refresh_token: config.getOrThrow<string>('google.refreshToken'),
    });
    this.calendar = google.calendar({ version: 'v3', auth });
  }

  async createEvent({
    title,
    startTime,
    endTime,
    timezone,
    attendees,
  }: CreateEventParams): Promise<CreateEventResult> {
    this.logger.log(`Creating event: "${title}" [${timezone}] for ${attendees.join(', ') || 'no attendees'}`);

    const { data } = await this.calendar.events.insert({
      calendarId: 'primary',
      conferenceDataVersion: 1,
      requestBody: {
        summary: title,
        start: { dateTime: startTime, timeZone: timezone },
        end: { dateTime: endTime, timeZone: timezone },
        attendees: attendees.map((email) => ({ email })),
        conferenceData: {
          createRequest: { requestId: String(Date.now()) },
        },
      },
    });

    this.logger.log(`Event created: ${data.id}`);
    return { eventId: data.id!, meetingLink: data.hangoutLink };
  }
}
