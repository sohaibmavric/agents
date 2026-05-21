import { plainToInstance } from 'class-transformer';
import { IsString, IsUrl, IsOptional, IsInt, Min, Max, validateSync } from 'class-validator';

class EnvironmentVariables {
  @IsString()
  GOOGLE_CLIENT_ID: string;

  @IsString()
  GOOGLE_CLIENT_SECRET: string;

  @IsUrl({ require_tld: false })
  GOOGLE_REDIRECT_URI: string;

  @IsString()
  GOOGLE_REFRESH_TOKEN: string;

  @IsString()
  OPENAI_API_KEY: string;

  @IsString()
  SLACK_BOT_TOKEN: string;

  @IsString()
  SLACK_APP_TOKEN: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 3000;
}

export function validate(config: Record<string, unknown>) {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validated, { skipMissingProperties: false });

  if (errors.length > 0) {
    throw new Error(errors.toString());
  }

  return validated;
}
