import { PrismaPg } from '@prisma/adapter-pg';
import { attachDatabasePool } from '@vercel/functions';
import pg from 'pg';
import { PrismaClient } from '../../generated/prisma/client.js';
import { config } from '../config/index.js';
import { postgresConfig } from './databaseConfig.js';

const pool = new pg.Pool(postgresConfig(config.DATABASE_URL, config.DATABASE_CONNECTION_LIMIT));

// On Vercel, keeps the function awake after each query until the pool has closed its idle connections
attachDatabasePool(pool);

export const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });
