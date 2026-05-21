import { Controller, Get, Query, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { CalendarService } from '../calendar/calendar.service';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly calendarService: CalendarService,
  ) {}

  @Get('calendar/test')
  @ApiOperation({ summary: 'Direct calendar API test — bypasses agent to show raw Google error' })
  async calendarTest() {
    return this.calendarService.createEvent({
      title: 'Test Event',
      startTime: new Date(Date.now() + 3600_000).toISOString(),
      endTime: new Date(Date.now() + 7200_000).toISOString(),
      timezone: 'UTC',
      attendees: [],
    });
  }

  @Get('google/url')
  @ApiOperation({ summary: 'Return the OAuth URL without redirecting (debug)' })
  googleAuthUrl() {
    return { url: this.authService.getAuthUrl() };
  }

  @Get('google')
  @ApiOperation({ summary: 'Redirect to Google OAuth consent screen' })
  googleAuth(@Res() res: Response) {
    const url = this.authService.getAuthUrl();
    res.redirect(url);
  }

  @Get('google/callback')
  @ApiOperation({ summary: 'OAuth2 callback — prints refresh token to copy into .env' })
  async googleCallback(@Query('code') code: string, @Res() res: Response) {
    const { refreshToken, accessToken } = await this.authService.exchangeCode(code);

    res.send(`
      <html><body style="font-family:monospace;padding:2rem">
        <h2>OAuth2 Success</h2>
        <p>Copy this into your <code>.env</code>:</p>
        <pre style="background:#f4f4f4;padding:1rem;border-radius:4px">GOOGLE_REFRESH_TOKEN=${refreshToken}</pre>
        <p style="color:#888;font-size:.85rem">Access token (expires in 1h): ${accessToken}</p>
      </body></html>
    `);
  }
}
