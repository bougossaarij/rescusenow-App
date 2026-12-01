import { Pool, PoolConfig } from "pg";
import { config } from "../config";

const poolConfig: PoolConfig = {
  host: config.db.host,
  port: config.db.port,
  database: config.db.database,
  user: config.db.user,
  password: config.db.password,
  options: `-c search_path=${config.db.schema}`,
};

export const pool = new Pool(poolConfig);