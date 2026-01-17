// src/leads/sync/random-user-sync.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import axios from 'axios';
import { Lead } from '../leads.entity';

@Injectable()
export class RandomUserSyncService {
  private readonly logger = new Logger(RandomUserSyncService.name);

  constructor(
    @InjectRepository(Lead)
    private readonly leadRepo: Repository<Lead>,
  ) {}

  // corre cada minuto (podés bajar la frecuencia si querés)
  @Cron(CronExpression.EVERY_MINUTE)
  async syncRandomUsers() {
    this.logger.log('Starting random user sync...');
    const res = await axios.get('https://randomuser.me/api/', {
      params: { results: 10 },
    });

    const users = res.data.results as any[];

    for (const user of users) {
      const externalId = user.login?.uuid;
      const email = user.email;
      const firstName = user.name.first;
      const lastName = user.name.last;
      const phone = user.phone;

      // ✅ deduplicación por externalId o email
      const exists = await this.leadRepo.findOne({
        where: [{ externalId }, { email }],
      });
      if (exists) {
        this.logger.debug(`Skipping duplicated lead: ${email}`);
        continue;
      }

      const lead = this.leadRepo.create({
        externalId,
        email,
        firstName,
        lastName,
        fullName: `${firstName} ${lastName}`,
        phone,
        source: 'random_user',
      });

      try {
        await this.leadRepo.save(lead);
        this.logger.debug(`Lead created from RandomUser: ${email}`);
      } catch (err) {
        this.logger.error(`Error saving lead ${email}`, err);
      }
    }

    this.logger.log('Random user sync finished.');
  }
}
