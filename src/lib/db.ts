import postgres, { type Sql } from 'postgres';
import { requireDatabase } from './env';

let client: Sql | undefined;

export function db(): Sql {
  if (client) return client;

  const connectionString = requireDatabase();
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(connectionString);

  client = postgres(connectionString, {
    max: 3,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false,
    ssl: local ? false : 'require',
  });

  return client;
}
