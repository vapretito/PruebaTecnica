// src/leads/leads.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { Lead } from './leads.entity';
import { LeadsService } from './leads.service';
import { LeadsController } from './leads.controller';
import { SummarizeProcessor } from './jobs/summarize.processor';
import { RandomUserSyncService } from './sync/random-user-sync.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Lead]),
    BullModule.registerQueue({ name: 'lead-summarize' }),
  ],
  controllers: [LeadsController],
  providers: [LeadsService, SummarizeProcessor, RandomUserSyncService],
  exports: [LeadsService],
})
export class LeadsModule {}
