import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const SEMAPHORE_MESSAGES_URL = 'https://api.semaphore.co/api/v4/messages';

/** Converts our internal E.164 (+639XXXXXXXXX) to Semaphore's expected local (09XXXXXXXXX) format. */
function toLocalPhFormat(e164Phone: string): string {
  return e164Phone.replace(/^\+63/, '0');
}

@Injectable()
export class SemaphoreService {
  constructor(private readonly config: ConfigService) {}

  async sendOtp(phone: string, code: string): Promise<void> {
    const apiKey = this.config.get<string>('SEMAPHORE_API_KEY');
    if (!apiKey) {
      throw new InternalServerErrorException('SMS provider not configured');
    }

    const response = await fetch(SEMAPHORE_MESSAGES_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        apikey: apiKey,
        number: toLocalPhFormat(phone),
        message: `Your Amakan verification code is ${code}. It expires in 5 minutes.`,
      }),
    });

    if (!response.ok) {
      throw new InternalServerErrorException('Failed to send OTP SMS');
    }
  }
}
