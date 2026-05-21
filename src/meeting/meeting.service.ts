import { Inject, Injectable, Logger } from "@nestjs/common";
import { run, Agent } from "@openai/agents";
import { MEETING_AGENT } from "./agents/meeting.agent";
import { MeetingResponseDto } from "./dto/meeting-response.dto";

@Injectable()
export class MeetingService {
  private readonly logger = new Logger(MeetingService.name);

  constructor(@Inject(MEETING_AGENT) private readonly agent: Agent) {}

  async schedule(
    message: string,
    timezone = "Asia/Karachi",
  ): Promise<MeetingResponseDto> {
    this.logger.log(`Processing: "${message}" [tz: ${timezone}]`);

    const now = new Date().toLocaleString("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    const input = `[User timezone: ${timezone}]\n[Current date and time: ${now}]\n${message}`;
    const result = await run(this.agent, input);

    return {
      finalOutput: result.finalOutput ?? "",
      agentName: result.lastAgent?.name ?? this.agent.name,
    };
  }
}
