import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { Database } from '../../shared/db/database.js';
import { users } from '../../shared/db/schema/index.js';

export type UserRow = typeof users.$inferSelect;

@Injectable()
export class AuthRepository {
  constructor(private readonly database: Database) {}

  async findUserById(userId: string): Promise<UserRow | undefined> {
    const [user] = await this.database.db.select().from(users).where(eq(users.id, userId));
    return user;
  }
}
