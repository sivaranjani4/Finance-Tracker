require('dotenv').config();
const { Client } = require('pg');
const fs = require('fs');

async function checkSchema() {
  const client = new Client({
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'fintrack',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASS || 'siva4',
  });

  try {
    await client.connect();
    console.log('Connected to DB');

    const budgets = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'budgets'
      ORDER BY column_name;
    `);

    const users = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'users'
      ORDER BY column_name;
    `);

    const tables = await client.query(`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';`);

    const report = {
      budgets: budgets.rows,
      users: users.rows,
      tables: tables.rows.map(t => t.table_name)
    };

    fs.writeFileSync('schema_report.json', JSON.stringify(report, null, 2));
    console.log('Report saved to schema_report.json');
    console.log('--- Budget Columns ---');
    budgets.rows.forEach(r => console.log(`${r.column_name}: ${r.data_type} (Default: ${r.column_default})`));

  } catch (err) {
    console.error('Diagnostic failed:', err.message);
  } finally {
    await client.end();
  }
}

checkSchema();
