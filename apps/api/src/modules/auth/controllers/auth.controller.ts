import { Body, Controller, Get, Post, Req, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { SigninReqDto } from '../dtos/req';
import { SignupReqDto } from '../dtos/req';
import { RefreshReqDto } from '../dtos/req';
import { SigninService } from '../services';
import { SignupService } from '../services';
import { RefreshTokenService } from '../services';
import { LogoutService } from '../services';
import { JwtAuthGuard } from '../../../shared/guards';
import { CurrentUser } from '../../../shared/decorators';
import { TokenPair } from '../../../shared/security';
import {MeService} from "../services/me.service";

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly signinService: SigninService,
    private readonly signupService: SignupService,
    private readonly refreshTokenService: RefreshTokenService,
    private readonly logoutService: LogoutService,
    private readonly meService: MeService,
  ) {}

  @ApiOperation({ summary: 'Sign in with email and password' })
  @Post('signin')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async signin(@Body() dto: SigninReqDto, @Res({ passthrough: true }) res: Response): Promise<TokenPair> {
    const tokens = await this.signinService.execute(dto);
    this.setRefreshCookie(res, tokens.refreshToken, tokens.refreshTokenExpiresAt);
    return tokens;
  }

  @ApiOperation({ summary: 'Register a new user account' })
  @Post('signup')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async signup(@Body() dto: SignupReqDto, @Res({ passthrough: true }) res: Response): Promise<TokenPair> {
    const tokens = await this.signupService.execute(dto);
    this.setRefreshCookie(res, tokens.refreshToken, tokens.refreshTokenExpiresAt);
    return tokens;
  }

  @ApiOperation({ summary: 'Refresh access token using refresh token' })
  @Post('refresh')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async refresh(@Body() dto: RefreshReqDto, @Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<TokenPair> {
    const cookies = (req as Request & { cookies?: Record<string, string> }).cookies;
    const refreshToken: string | undefined =
      typeof dto.refreshToken === 'string'
        ? dto.refreshToken
        : typeof cookies?.refresh_token === 'string'
          ? cookies.refresh_token
          : undefined;
    const tokens = await this.refreshTokenService.execute({ refreshToken });
    this.setRefreshCookie(res, tokens.refreshToken, tokens.refreshTokenExpiresAt);
    return tokens;
  }

  @ApiOperation({ summary: 'Get current user account' })
  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('AccessToken')
  async me(@CurrentUser() id: number){
    if(!id) throw new UnauthorizedException();
    return this.meService.execute(id);
  }

  @ApiOperation({ summary: 'Logout and revoke all sessions' })
  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('AccessToken')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const sessionId = req.user?.sessionId;
    if (!sessionId) throw new UnauthorizedException();
    res.clearCookie('refresh_token', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'prod', path: '/api/v1/auth' });
    return this.logoutService.execute(sessionId);
  }

  private setRefreshCookie(res: Response, token: string, expiresAt: Date): void {
    res.cookie('refresh_token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'prod', sameSite: 'lax', expires: expiresAt, path: '/api/v1/auth' });
  }
}
