import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import postgres from 'postgres';
import { resolveDatabase } from '../src/lib/database-config';
import { splitSqlStatements } from '../src/lib/sql';

const resolution = resolveDatabase();
if (!resolution.configured) {
  console.error(resolution.reason);
  process.exit(1);
}

const config = resolution.config;
const sql =
  config.provider === 'motherduck'
    ? postgres({
        host: config.host,
        port: config.port,
        database: config.database,
        user: config.user,
        password: config.token,
        ssl: config.ssl,
        max: 1,
        connect_timeout: 10,
        prepare: false,
        fetch_types: false,
      })
    : postgres(config.connectionString, {
        max: 1,
        connect_timeout: 10,
        prepare: false,
      });

try {
  const schemaName = config.provider === 'motherduck' ? 'motherduck-schema.sql' : 'schema.sql';
  const schemaPath = fileURLToPath(new URL(`../db/${schemaName}`, import.meta.url));
  const schema = await readFile(schemaPath, 'utf8');

  for (const statement of splitSqlStatements(schema)) {
    await sql.unsafe(statement);
  }

  const label =
    config.provider === 'motherduck'
      ? `MotherDuck database "${config.database}"`
      : 'PostgreSQL database';
  console.log(`Initialized ${label}.`);
} finally {
  await sql.end({ timeout: 5 });
}
