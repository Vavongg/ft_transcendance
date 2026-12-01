import { Module } from '@nestjs/common';
import { ChatModule } from './chat/chat.module';

import { AbilityImportService } from './api/api-abilities';
import {
  MoveAilmentImportService,
  MoveDamageClassImportService,
  MoveImportService,
} from './api/api-moves';
import { NatureImportService } from './api/api-nature';
import { ApiPokemonService } from './api/api-pokemon';
import { TypeImportService } from './api/api-type';
import { ImportController } from './app.controller';
import { ImportAllDataService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [PrismaModule, ChatModule, AuthModule],
  controllers: [ImportController],
  providers: [
    ImportAllDataService,
    ApiPokemonService,
    MoveImportService,
    MoveDamageClassImportService,
    MoveAilmentImportService,
    AbilityImportService,
    NatureImportService,
    TypeImportService,
  ],
})
export class AppModule {}
