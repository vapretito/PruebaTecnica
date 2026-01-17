// src/leads/leads.controller.ts
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';
import { LeadsService } from './leads.service';
import { CreateLeadDto } from './dto/create-lead.dto';
import { ApiKeyGuard } from '../common/guards/api-key.guard';

@UseGuards(ApiKeyGuard)
@Controller()
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  @Get('ping')
  ping() {
    return { ok: true, message: 'pong' };
  }

  @Post('create-lead')
  createLead(@Body() dto: CreateLeadDto) {
    return this.leadsService.createLead(dto);
  }

  @Get('leads')
  getLeads() {
    return this.leadsService.findAll();
  }

  // ✅ cacheado en Redis con TTL = 60s
  @UseInterceptors(CacheInterceptor)
  @CacheTTL(60)
  @Get('leads/:id')
  getLead(@Param('id') id: string) {
    return this.leadsService.findOne(id);
  }

  @Post('leads/:id/summarize')
  async summarize(@Param('id') id: string) {
    return this.leadsService.enqueueSummarizeLead(id);
  }
}
