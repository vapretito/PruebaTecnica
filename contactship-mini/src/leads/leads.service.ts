// src/leads/leads.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lead } from './leads.entity';
import { CreateLeadDto } from './dto/create-lead.dto';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';

@Injectable()
export class LeadsService {
  constructor(
    @InjectRepository(Lead)
    private readonly leadRepo: Repository<Lead>,
    @InjectQueue('lead-summarize')
    private readonly summarizeQueue: Queue,
  ) {}

  async createLead(dto: CreateLeadDto): Promise<Lead> {
    const lead = this.leadRepo.create({
      ...dto,
      fullName: `${dto.firstName} ${dto.lastName}`,
      source: 'manual',
    });
    return this.leadRepo.save(lead);
  }

  async findAll(): Promise<Lead[]> {
    return this.leadRepo.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<Lead> {
    const lead = await this.leadRepo.findOne({ where: { id } });
    if (!lead) throw new NotFoundException('Lead not found');
    return lead;
  }

  async updateSummary(id: string, summary: string, nextAction: string) {
    await this.leadRepo.update(id, { summary, nextAction });
    return this.findOne(id);
  }

  // ✅ encola el trabajo de “IA”
  async enqueueSummarizeLead(id: string) {
    await this.summarizeQueue.add('summarize', { leadId: id });
    return { status: 'queued' };
  }
}
