import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Organizer, User } from '../../entities';
import { UsersController } from './users.controller';

@Module({ imports: [TypeOrmModule.forFeature([User, Organizer])], controllers: [UsersController] })
export class UsersModule {}
