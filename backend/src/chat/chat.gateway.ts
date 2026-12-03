import {
    WebSocketGateway,
    WebSocketServer,
    OnGatewayInit,
    OnGatewayConnection,
    OnGatewayDisconnect,
    SubscribeMessage,
    ConnectedSocket,
    MessageBody,
} from '@nestjs/websockets';
import {Server, Socket} from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import type { JwtPayload } from '../auth/jwt-auth.guard';
import {CreateMessageDto } from './dto/create-message.dto';
import { ChatService } from './chat.service';
import { UsePipes, ValidationPipe } from '@nestjs/common';

type ChatUser = {
    userId: number;
    username: string;
};

function readCookie(header: string | undefined, name: string): string | undefined{
    if (!header) {
        return (undefined);
    }
    const parts = header.split(';');
    for (const part of parts){
        const cookie = part.trim();
        const prefix = `${name}=`;
        if(cookie.startsWith(prefix)){
            return cookie.slice(prefix.length);
        }
    }
    return undefined;
}

@UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
@WebSocketGateway({cors: {origin:'*'}})
export class ChatGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect{
    constructor (
        private ChatService: ChatService,
        private readonly jwt: JwtService,
    ){}
    @WebSocketServer()
    server: Server;
    afterInit(server: Server) { //hook appelé 1x apres le démarrage de l'app
        server.use(async (socket, next) => { // ce que j'ai demandé de faire a chaque entrée
            const token = readCookie(socket.handshake.headers.cookie,'access_token',);
            if (!token) {
                return next(new Error('Unauthorized'));
            }
            try {
                const payload = await this.jwt.verifyAsync<JwtPayload>(token);
                if (typeof payload.sub !== 'number' || typeof payload.username !== 'string') {
                    return next(new Error('Unauthorized'));
                }
                const user: ChatUser = {
                    userId: payload.sub,
                    username: payload.username,
                };
                socket.data.user = user;
                next();
            } catch {
                next(new Error('Unauthorized'));
            }
        });
    }

    handleConnection(client: Socket) {
        const user = client.data.user as ChatUser | undefined;
        if (!user) {
            client.disconnect();
            return;
        }
        void client.join('general');
        console.log(`Client connecté :${client.id} ${user.username}`);
        client.emit('chat:history', this.ChatService.history());
        this.server.to('general').emit('notification', `${user.username} joined the chat`);
    }

    handleDisconnect(client: Socket) {
        const user = client.data.user as ChatUser | undefined;
        const username = user?.username ?? client.id;

        console.log(`Client déconnecté : ${username}`);
        this.server.to('general').emit('notification', `${username} left the chat`);
    }

    @SubscribeMessage('chat:send')
    async handleMessage(
        @ConnectedSocket() client: Socket,
        @MessageBody() dto: CreateMessageDto
    ){
        const user = client.data.user as ChatUser | undefined;
        if (!user) {
            client.disconnect();
            return;
        }
        const content = dto.content?.trim();
        if (!content || content.length > 1000) {
            client.emit('chat:error', {
                code: 'INVALID_MESSAGE',
                message: 'Message vide ou trop long (1000 max)',
            });
            return;
        }
        const message = this.ChatService.createMessage(user.username, content);
        this.server.to('general').emit('chat:message', message);
    }
}
