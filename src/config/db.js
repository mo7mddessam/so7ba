import 'dotenv/config';
import { Sequelize } from 'sequelize';
import pg from 'pg';

const useSsl = process.env.DB_SSL === 'true' || !!process.env.DATABASE_URL;

const options = {
  dialect: 'postgres',
  dialectModule: pg,
  logging: false,
  dialectOptions: useSsl ? { ssl: { require: true, rejectUnauthorized: true } } : {},
  pool: { max: process.env.VERCEL ? 2 : 10, min: 0, idle: 5000, acquire: 20000 },
};
const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, options)
  : new Sequelize(
      process.env.DB_NAME,
      process.env.DB_USER,
      process.env.DB_PASS,
      {
        ...options,
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT) || 5432,
      }
    );

export default sequelize;
