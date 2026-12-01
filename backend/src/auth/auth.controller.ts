import { Body, Post, Get, Res, Req, Controller, HttpCode, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import type { Response, Request } from 'express';
import { JwtAuthGuard, type JwtPayload } from './jwt-auth.guard';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(200) // pour ok car envoie 201 par defaut pour les post (2O1: created)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response){ // header Set-cookie 
    // Vérifie identifiants, signe le JWT, pose le cookie HttpOnly sur `res`
    return this.authService.login(dto, res);
  }

  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) res: Response): void {
    res.clearCookie('access_token', { path: '/' });
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@Req() req: Request & {user: JwtPayload}){
    return this.authService.me(req.user.sub)
  }
}