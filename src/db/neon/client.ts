import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "../../config/env";
import * as relations from "./relations";
import * as schema from "./schema";

export async function getDb() {
  const pool = new Pool({
    connectionString: env.NEON_CONNECTION_STRING,
    max: 5,
    idleTimeoutMillis: 10000,
  });

  const db = drizzle(pool, { schema: { ...schema, ...relations } });

  return {
    db,
    cleanup: async () => {
      await pool.end();
    },
  };
}
