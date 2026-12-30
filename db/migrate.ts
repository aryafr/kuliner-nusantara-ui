import fs from 'node:fs';
import path from 'node:path';
import 'dotenv/config';
import { neon } from '@neondatabase/serverless';

async function migrate() {
  const directUrl = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!directUrl) {
    console.error(
      'Missing DATABASE_URL_UNPOOLED / DATABASE_URL. Run `neon login --profile DEFAULT` & `neon link`, or add your connection string to .env.'
    );
    process.exit(1);
  }

  const sql = neon(directUrl);
  const schemaPath = path.resolve(process.cwd(), 'db/schema.sql');
  const rawSql = fs.readFileSync(schemaPath, 'utf8');

  const statements = rawSql
    .split(/;\s*(?:\r?\n|$)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith('--'));

  for (const stmt of statements) {
    await sql.query(stmt);
  }

  console.log(`Applied ${statements.length} DDL statements to Neon Lakebase Postgres.`);
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
