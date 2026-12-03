import postgres, { type Sql } from 'postgres';
import postgresSchema from '../../db/schema.sql?raw';
import motherduckSchema from '../../db/motherduck-schema.sql?raw';
import type { DatabaseConfig } from './database-config';
import { requireDatabase } from './env';
import { splitSqlStatements } from './sql';

let client: Sql | undefined;
let ready: Promise<void> | undefined;

function createClient(config: DatabaseConfig): Sql {
  if (config.provider === 'motherduck') {
    // MotherDuck's Postgres wire endpoint is the serverless-safe path: no
    // native DuckDB extension or local filesystem is required in the Worker.
    return postgres({
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.user,
      password: config.token,
      ssl: config.ssl,
      max: 3,
      idle_timeout: 20,
      connect_timeout: 10,
      prepare: false,
      fetch_types: false,
    });
  }

  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(config.connectionString);
  return postgres(config.connectionString, {
    max: 3,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false,
    ssl: local ? false : 'require',
  });
}

async function initialize(sql: Sql, provider: DatabaseConfig['provider']): Promise<void> {
  if (process.env.DB_AUTO_MIGRATE === 'false') return;

  const schema = provider === 'motherduck' ? motherduckSchema : postgresSchema;
  for (const statement of splitSqlStatements(schema)) {
    await sql.unsafe(statement);
  }
}

/**
 * Return a ready database client. Idempotent schema setup runs once per
 * server instance; set DB_AUTO_MIGRATE=false to manage migrations manually
 * with `npm run db:init`.
 */
export async function db(): Promise<Sql> {
  if (!client) {
    const config = requireDatabase();
    client = createClient(config);
    ready = initialize(client, config.provider);
  }

  try {
    await ready;
  } catch (error) {
    client = undefined;
    ready = undefined;
    throw error;
  }

  return client;
}
