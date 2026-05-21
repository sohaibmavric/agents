import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { google } from 'googleapis';

const SCOPES = ['https://www.googleapis.com/auth/calendar.events'];

@Injectable()
export class AuthService {
  private readonly oauth2Client;

  constructor(private readonly config: ConfigService) {
    this.oauth2Client = new google.auth.OAuth2(
      config.getOrThrow<string>('google.clientId'),
      config.getOrThrow<string>('google.clientSecret'),
      config.getOrThrow<string>('google.redirectUri'),
    );
  }

  getAuthUrl(): string {
    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: SCOPES,
    });
  }

  async exchangeCode(code: string): Promise<{ refreshToken: string; accessToken: string }> {
    const { tokens } = await this.oauth2Client.getToken(code);

    if (!tokens.refresh_token) {
      throw new Error('No refresh_token returned. Ensure prompt=consent was sent and the account has not previously authorized this app.');
    }

    return {
      refreshToken: tokens.refresh_token,
      accessToken: tokens.access_token!,
    };
  }
}
