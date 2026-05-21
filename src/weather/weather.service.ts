import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  run,
  InputGuardrailTripwireTriggered,
  OutputGuardrailTripwireTriggered,
} from "@openai/agents";
import OpenAI from "openai";
import { weatherAgent } from "./agents/weather.agent";
import { WeatherResults } from "./schemas/weather-output.schema";

@Injectable()
export class WeatherService {
  private readonly logger = new Logger(WeatherService.name);
  private readonly openai: OpenAI;

  constructor(private readonly config: ConfigService) {
    this.openai = new OpenAI({
      apiKey: this.config.get<string>("OPENAI_API_KEY"),
    });
  }

  async chatCompletion(
    message: string,
  ): Promise<{ approach: string; response: string }> {
    this.logger.log(`[Chat Completion] "${message}"`);

    const completion = await this.openai.chat.completions.create({
      model: "gpt-4.1",
      messages: [
        {
          role: "system",
          content:
            "You are a weather assistant. Answer weather questions honestly.",
        },
        { role: "user", content: message },
      ],
    });

    return {
      approach: "chat_completion",
      response: completion.choices[0].message.content ?? "",
    };
  }

  async agent(message: string): Promise<{
    approach: string;
    toolCallsMade: boolean;
    data: WeatherResults | null;
    guardrailError?: string;
  }> {
    this.logger.log(`[Agent] "${message}"`);

    try {
      const result = await run(weatherAgent, message);
      return {
        approach: "agent",
        toolCallsMade: result.newItems.some(
          (item) => item.type === "tool_call_item",
        ),
        data: result.finalOutput ?? null,
      };
    } catch (err) {
      if (err instanceof InputGuardrailTripwireTriggered) {
        this.logger.warn(`Input guardrail blocked: ${err.result.output.outputInfo}`);
        return {
          approach: "agent",
          toolCallsMade: false,
          data: null,
          guardrailError: `Input blocked by "${err.result.guardrail.name}": ${err.result.output.outputInfo}`,
        };
      }
      if (err instanceof OutputGuardrailTripwireTriggered) {
        this.logger.warn(`Output guardrail blocked: ${err.result.output.outputInfo}`);
        return {
          approach: "agent",
          toolCallsMade: true,
          data: null,
          guardrailError: `Output blocked by "${err.result.guardrail.name}": ${err.result.output.outputInfo}`,
        };
      }
      throw err;
    }
  }
}
