// src/leads/jobs/summarize.processor.ts
import { Processor, Process } from '@nestjs/bull';
import type { Job } from 'bull';
import { LeadsService } from '../leads.service';

@Processor('lead-summarize')
export class SummarizeProcessor {
  constructor(private readonly leadsService: LeadsService) {}

  @Process('summarize')
  async handleSummarize(job: Job<{ leadId: string }>) {
    const { leadId } = job.data;
    const lead = await this.leadsService.findOne(leadId);

    // “IA” simple: construimos un resumen y próxima acción
    const summary = `Lead ${lead.fullName} (${lead.email}) de origen ${lead.source}. Teléfono: ${
      lead.phone ?? 'no especificado'
    }.`;

    const nextAction =
      'Contactar al lead por email en las próximas 24 horas para entender mejor sus necesidades.';

    await this.leadsService.updateSummary(leadId, summary, nextAction);
  }
}
