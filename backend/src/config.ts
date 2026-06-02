import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: Number(process.env.BACKEND_PORT || process.env.PORT || 4010),
  jwtSecret: process.env.JWT_SECRET || 'eatandmove-dev-secret',
  adminUsername: process.env.ADMIN_USERNAME || 'admin',
  adminPassword: process.env.ADMIN_PASSWORD || 'eatandmove2026',
  dataFile: process.env.DATA_FILE || './data/eatandmove.json',
};
