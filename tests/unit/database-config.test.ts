import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  isDuckDbUrl,
  motherDuckDatabaseName,
  motherDuckHostFromToken,
  resolveDatabase,
} from '../../src/lib/database-config.ts';
import { splitSqlStatements } from '../../src/lib/sql.ts';

test('MotherDuck database names are read from DuckDB URIs', () => {
  assert.equal(isDuckDbUrl('duckdb:///md:דופמין'), true);
  assert.equal(isDuckDbUrl('md:דופמין'), true);
  assert.equal(isDuckDbUrl('postgresql://localhost/db'), false);
  assert.equal(motherDuckDatabaseName('duckdb:///md:דופמין'), 'דופמין');
  assert.equal(motherDuckDatabaseName('md:analytics'), 'analytics');
  assert.equal(motherDuckDatabaseName('md:'), undefined);
});

test('PostgreSQL remains the default for postgres connection strings', () => {
  const result = resolveDatabase({ DATABASE_URL: 'postgresql://user:pass@host/db' });
  assert.equal(result.configured, true);
  assert.equal(result.provider, 'postgres');
  if (result.configured && result.config.provider === 'postgres') {
    assert.equal(result.config.connectionString, 'postgresql://user:pass@host/db');
  }
});

test('The supplied DuckDB URI selects MotherDuck and defaults to the דופמין database', () => {
  const result = resolveDatabase({
    DATABASE_URL: 'duckdb:///md:דופמין',
    MOTHERDUCK_TOKEN: 'secret-token',
  });
  assert.equal(result.configured, true);
  assert.equal(result.provider, 'motherduck');
  if (result.configured && result.config.provider === 'motherduck') {
    assert.equal(result.config.database, 'דופמין');
    assert.equal(result.config.host, 'pg.us-east-1-aws.motherduck.com');
    assert.equal(result.config.port, 5432);
    assert.equal(result.config.user, 'postgres');
    assert.equal(result.config.ssl, 'verify-full');
    assert.equal(result.config.token, 'secret-token');
  }
});

test('MotherDuck region is derived from the access-token claim', () => {
  const payload = Buffer.from(JSON.stringify({ mdRegion: 'aws-eu-central-1' })).toString(
    'base64url',
  );
  const token = `header.${payload}.signature`;
  assert.equal(motherDuckHostFromToken(token), 'pg.eu-central-1-aws.motherduck.com');

  const result = resolveDatabase({ MOTHERDUCK_TOKEN: token });
  assert.equal(result.configured, true);
  if (result.configured && result.config.provider === 'motherduck') {
    assert.equal(result.config.host, 'pg.eu-central-1-aws.motherduck.com');
  }
});

test('MotherDuck can be selected with a token alone', () => {
  const result = resolveDatabase({ MOTHERDUCK_TOKEN: 'token' });
  assert.equal(result.configured, true);
  if (result.configured && result.config.provider === 'motherduck') {
    assert.equal(result.config.database, 'דופמין');
  }
});

test('MotherDuck reports a precise missing-token configuration error', () => {
  const result = resolveDatabase({ DATABASE_URL: 'duckdb:///md:דופמין' });
  assert.equal(result.configured, false);
  assert.equal(result.provider, 'motherduck');
  if (!result.configured) assert.match(result.reason, /MOTHERDUCK_TOKEN/);
});

test('SQL migration splitting ignores comments and quoted semicolons', () => {
  const sql = `-- leading comment\nCREATE TABLE example (id text, note text DEFAULT 'a;b');\n\n-- another\nINSERT INTO example VALUES ('x', 'it''s;fine');`;
  assert.deepEqual(splitSqlStatements(sql), [
    "CREATE TABLE example (id text, note text DEFAULT 'a;b')",
    "INSERT INTO example VALUES ('x', 'it''s;fine')",
  ]);
});

test('MotherDuck schema avoids unsupported PostgreSQL-only constraints', () => {
  const schema = readFileSync(new URL('../../db/motherduck-schema.sql', import.meta.url), 'utf8');
  assert.doesNotMatch(schema, /ON DELETE (CASCADE|SET NULL|SET DEFAULT)/i);
  assert.match(schema, /CREATE TABLE IF NOT EXISTS users/);
  const auth = readFileSync(new URL('../../src/lib/auth.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(auth, /FOR UPDATE/i);
  assert.match(auth, /RETURNING email/);
});
