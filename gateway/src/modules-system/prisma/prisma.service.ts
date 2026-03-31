import { Injectable } from '@nestjs/common';
import { PrismaClient } from './generated/prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { DATABASE_URL } from 'src/common/constant/app.constant';

@Injectable()
export class PrismaService extends PrismaClient {
  constructor() {
    const url = new URL(DATABASE_URL as string);
    console.log('DATABASE_URL', url);

    const adapter = new PrismaMariaDb({
      user: url.username,
      password: url.password,
      host: url.hostname,
      port: parseInt(url.port),
      database: url.pathname.substring(1),
      allowPublicKeyRetrieval: true,
    });

    super({
      adapter,
    });
  }

  async onModuleInit() {
    try {
      await this.$queryRaw`SELECT 1`;
      console.log('Prisma initialized successfully');
    } catch (error) {
      console.error('Error initializing Prisma:', error);
    }
  }
}
