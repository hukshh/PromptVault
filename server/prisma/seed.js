import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Read the SQL seed script file
  const sqlPath = path.join(__dirname, '../database/insert_sample_data.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');

  // Split SQL file into clean individual query blocks
  // Regex helps filter comments and correctly align split queries
  const statements = sql
    .split(';')
    .map(stmt => stmt.trim())
    .filter(stmt => stmt.length > 0);

  // Execute statements sequentially
  for (const statement of statements) {
    // Strip comments line by line
    const cleanStatement = statement
      .split('\n')
      .filter(line => !line.trim().startsWith('--'))
      .join('\n')
      .trim();

    if (cleanStatement.length > 0) {
      await prisma.$executeRawUnsafe(`${cleanStatement};`);
    }
  }

  console.log('✅ Database seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
