import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { SlackService } from './slack.service';
import { MeetingService } from '../meeting/meeting.service';

// matches proper Slack mentions: <@U12345> or <@U12345|displayname>
const MENTION_REGEX = /<@([A-Z0-9]+)(?:\|[^>]+)?>/g;

// matches plain-text @name mentions typed without autocomplete
const PLAIN_MENTION_REGEX = /@([\w.]+)/g;

@Injectable()
export class SlackListener implements OnModuleInit {
  private readonly logger = new Logger(SlackListener.name);

  constructor(
    private readonly slack: SlackService,
    private readonly meetingService: MeetingService,
  ) {}

  onModuleInit() {
    this.registerMentionHandler();
    this.registerSlashCommand();
  }

  private registerMentionHandler() {
    this.slack.app.event('app_mention', async ({ event, say }) => {
      const { text, ts } = event as any;
      await this.handleRequest(text, ts, say);
    });
    this.logger.log('app_mention handler registered');
  }

  private registerSlashCommand() {
    this.slack.app.command('/meeting', async ({ ack, body, respond }) => {
      await ack();

      const { text } = body;

      this.logger.log(`Slash command raw text: "${text}"`);

      if (!text?.trim()) {
        await respond({
          response_type: 'ephemeral',
          text: 'Usage: `/meeting <request> @person1 @person2`\nExample: `/meeting sync tomorrow at 3pm @alice @bob`',
        });
        return;
      }

      try {
        const emails = await this.resolveMentionedEmails(text);

        if (emails.length === 0) {
          await respond({ response_type: 'ephemeral', text: 'Mention at least one person to invite.' });
          return;
        }

        const cleanMessage = text.replace(MENTION_REGEX, '').trim();
        const prompt = `${cleanMessage}\nAttend: ${emails.join(', ')}`;

        this.logger.log(`Slash command prompt: "${prompt}" | emails: ${emails}`);

        await respond({ response_type: 'in_channel', text: ':hourglass: Scheduling your meeting...' });

        const result = await this.meetingService.schedule(prompt);

        await respond({ response_type: 'in_channel', text: result.finalOutput });
      } catch (err: any) {
        this.logger.error('Slash command failed', err?.message);
        await respond({ response_type: 'ephemeral', text: `Failed to schedule: ${err?.message ?? 'unknown error'}` });
      }
    });
    this.logger.log('/meeting slash command handler registered');
  }

  private async handleRequest(text: string, ts: string, say: any) {
    try {
      const emails = await this.resolveMentionedEmails(text);

      if (emails.length === 0) {
        await say({ text: 'Mention at least one person to invite.', thread_ts: ts });
        return;
      }

      await say({ text: ':hourglass: Scheduling your meeting...', thread_ts: ts });

      const cleanMessage = text.replace(MENTION_REGEX, '').trim();
      const prompt = `${cleanMessage}\nAttend: ${emails.join(', ')}`;
      const result = await this.meetingService.schedule(prompt);

      await say({ text: result.finalOutput, thread_ts: ts });
    } catch (err: any) {
      this.logger.error('Failed to schedule meeting from Slack', err?.message);
      await say({ text: `Failed to schedule: ${err?.message ?? 'unknown error'}`, thread_ts: ts });
    }
  }

  private async resolveMentionedEmails(text: string): Promise<string[]> {
    const results: string[] = [];

    // Format 1: proper Slack mentions <@U12345> or <@U12345|name>
    const ids = [...text.matchAll(MENTION_REGEX)].map((m) => m[1]);
    if (ids.length > 0) {
      this.logger.log(`Slack user IDs: ${ids.join(', ')}`);
      const emails = await Promise.all(ids.map((id) => this.slack.getUserEmail(id)));
      results.push(...emails.filter((e): e is string => e !== null));
    }

    // Format 2: plain-text @name mentions (typed without autocomplete)
    const names = [...text.matchAll(PLAIN_MENTION_REGEX)].map((m) => m[1]);
    if (names.length > 0) {
      this.logger.log(`Plain name mentions: ${names.join(', ')}`);
      const emails = await Promise.all(names.map((n) => this.slack.findEmailByName(n)));
      results.push(...emails.filter((e): e is string => e !== null));
    }

    const unique = [...new Set(results)];
    this.logger.log(`Resolved emails: ${unique.join(', ') || 'none'}`);
    return unique;
  }
}
