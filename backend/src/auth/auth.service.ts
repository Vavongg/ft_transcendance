import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hash, compare } from 'bcrypt';
import type { Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwt: JwtService,
    ) {}
    async register(dto: RegisterDto){
        const username = dto.username.trim();
        const email = dto.email.trim().toLowerCase();
        const existing = await this.prisma.user.findFirst({
        where: {
            OR: [{ username: username }, { email: email }],
        },
        select: { id: true, username: true, email: true},
        });
        if (existing) {
            throw new ConflictException('Username or email already used');  //class qui contient deja le status code erreur
        }
        const password = await hash(dto.password, 12);
        try { // eviter deux requetes simultanée
        const user = await this.prisma.user.create({
            data: {
                username,
                email,
                password,
            },
            select: {
                id: true,
                username: true,
                email: true,
                avatar: true,
                isOnline: true,
                createdAt: true,
                updatedAt: true,
            },
        });
        return { user };
        }
        catch (error){
            if(typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002'){
                throw new ConflictException('Username or email already used');
            }
            throw error;
        }
    }

    async login(dto: LoginDto, res: Response) {
        const username = dto.username.trim();
        const user = await this.prisma.user.findUnique({
        where: { username: username},
        select: { id: true, username: true, password: true, email: true, avatar: true},
        });
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }
        const isPasswordValid = await compare(dto.password, user.password);
        if(!isPasswordValid){
            throw new UnauthorizedException('Invalid credentials');
        }
        const token = await this.jwt.signAsync({
            sub: user.id,
            username: user.username,
        });
        res.cookie('access_token', token, {
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
            path: '/',
            maxAge: 60 * 60 * 1000, //expiration du cookie dans 1h comme Json Websocket token (JWT). garder cohérent avec token jwt
        }); //envoie automatique de cookie au navigateur sans passer par return
        return {user: { id: user.id, username: user.username, email: user.email, avatar: user.avatar}};
    }

    async me(userId: number) {
        const user = await this.prisma.user.findUnique({
            where:{ id: userId },
            select:{
                id: true,
                username: true,
                email: true,
                avatar: true,
            },
        });
        if(!user) {
            throw new UnauthorizedException('User not found');
        }
        return {user};
    }

    logout(res: Response){
        res.clearCookie('access_token', {
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
            path: '/',
        });
    }
}
