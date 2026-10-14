import { Injectable } from '@nestjs/common';
import { planSystemCollections } from '@echodump/core';
import { v7 as uuidv7 } from 'uuid';
import { CollectionsRepository } from './collections.repository.js';

@Injectable()
export class CollectionsService {
  constructor(private readonly repository: CollectionsRepository) {}

  /** Gives a new user Inbox, Ideas, Shopping (Grocery, Online) and Art. Safe to repeat. */
  async createSystemCollections(userId: string, now: Date = new Date()): Promise<void> {
    await this.repository.insertSystemCollections(userId, planSystemCollections(uuidv7), now);
  }
}
