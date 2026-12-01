// filtre de sécurté (CanActivate) placé devant les routes protégées, 
// intercepte la requete HTTP avant qu'elle arrive au controleur

import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { Request } from "express";

export type JwtPayload = {
    sub: number; //id de l'user
    username: string;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request & { user?: JwtPayload }>(); //recup request HTTP
    const token = req.cookies?.access_token;

    if (!token) {
      throw new UnauthorizedException('Missing access token');
    }
    try {
      const payload = await this.jwt.verifyAsync<JwtPayload>(token); //check et decode le token
      if (typeof payload.sub !== 'number') {
        throw new UnauthorizedException('Invalid token');
      }
      req.user = payload;
      return true;
    } 
    catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}