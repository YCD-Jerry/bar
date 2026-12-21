import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LedgerEntry } from '../../entities';
import { LedgerService } from './ledger.service';

@Module({ imports: [TypeOrmModule.forFeature([LedgerEntry])], providers: [LedgerService], exports: [LedgerService] })
export class SettlementsModule {}
