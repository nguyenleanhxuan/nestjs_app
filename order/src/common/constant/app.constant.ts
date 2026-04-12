import { config } from 'dotenv';

config();

export const DATABASE_URL = process.env.DATABASE_URL;

export const RABBIT_MQ_URL = process.env.RABBIT_MQ_URL;
