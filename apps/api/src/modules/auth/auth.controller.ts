import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import type { AuthTokenPayload } from '@amakan/shared-types';
import { AuthService } from './auth.service';
import { VerifyGoogleDto } from './dto/verify-google.dto';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('google/verify')
  verifyGoogle(@Body() dto: VerifyGoogleDto) {
    return this.auth.verifyGoogleToken(dto.idToken);
  }

  @Get('me')
  me(@CurrentUser() payload: AuthTokenPayload) {
    return this.auth.getCurrentSession(payload.sub);
  }

  @Post('logout')
  @HttpCode(204)
  logout(@CurrentUser() payload: AuthTokenPayload) {
    return this.auth.logout(payload.sub);
  }
}
