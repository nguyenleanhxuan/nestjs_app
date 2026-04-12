import { config } from 'dotenv';

config(); // Load environment variables from .env file

export const DATABASE_URL = process.env.DATABASE_URL;
export const REDIS_URL = process.env.REDIS_URL;
export const PORT = process.env.PORT || 3000;
export const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;

export const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;

export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
export const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
export const GOOGLE_CALLBACK_URL = process.env.GOOGLE_CALLBACK_URL;

export const ELASTIC_SEARCH_URL = process.env.ELASTIC_SEARCH_URL;
export const ELASTIC_SEARCH_USERNAME = process.env.ELASTIC_SEARCH_USERNAME;
export const ELASTIC_SEARCH_PASSWORD = process.env.ELASTIC_SEARCH_PASSWORD;

export const RABBIT_MQ_URL = process.env.RABBIT_MQ_URL;

export const port = PORT;
