import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { App, LogLevel } from '@slack/bolt';

@Injectable()
export class SlackService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SlackService.name);
  readonly app: App;

  constructor(private readonly config: ConfigService) {
    this.app = new App({
      token: config.getOrThrow<string>('slack.botToken'),
      appToken: config.getOrThrow<string>('slack.appToken'),
      socketMode: true,
      logLevel: LogLevel.WARN,
    });
  }

  async onModuleInit() {
    await this.app.start();
    this.logger.log('Slack bot connected via Socket Mode');
  }

  async onModuleDestroy() {
    await this.app.stop();
  }

  async getUserEmail(userId: string): Promise<string | null> {
    try {
      const res = await this.app.client.users.info({ user: userId });
      return res.user?.profile?.email ?? null;
    } catch {
      this.logger.warn(`Could not fetch email for Slack user ${userId}`);
      return null;
    }
  }

  async findEmailByName(name: string): Promise<string | null> {
    try {
      const res = await this.app.client.users.list({});
      const needle = name.toLowerCase();
      const match = res.members?.find((u) => {
        if (u.is_bot || u.deleted) return false;
        return (
          u.name?.toLowerCase() === needle ||
          u.profile?.display_name?.toLowerCase() === needle ||
          u.profile?.real_name?.toLowerCase() === needle
        );
      });
      return match?.profile?.email ?? null;
    } catch {
      this.logger.warn(`Could not find user by name: ${name}`);
      return null;
    }
  }

  async reply(channel: string, threadTs: string, text: string) {
    await this.app.client.chat.postMessage({
      channel,
      thread_ts: threadTs,
      text,
    });
  }
}
