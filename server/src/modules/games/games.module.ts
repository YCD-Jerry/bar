import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameScore } from '../../entities';
import { GamesController } from './games.controller';

@Module({ imports: [TypeOrmModule.forFeature([GameScore])], controllers: [GamesController] })
export class GamesModule {}
