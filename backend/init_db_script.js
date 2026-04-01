const { Client } = require('pg');

async function init() {
  // 1. Connect to default 'postgres' db to create 'fintrack' database
  const client = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres',
    password: 'siva4',
    port: 5432,
  });

  try {
    await client.connect();
    console.log('Connected to Postgres server...');

    // Drop and Recreate database for a "perfectly working" fresh start
    // Note: If you want to keep existing data, comment the next two lines
    // await client.query('DROP DATABASE IF EXISTS fintrack');
    // await client.query('CREATE DATABASE fintrack');
    console.log('Using database "fintrack".');
    await client.end();

    // 2. Connect to the new 'fintrack' database to create tables
    const ftClient = new Client({
      user: 'postgres',
      host: 'localhost',
      database: 'fintrack',
      password: 'siva4',
      port: 5432,
    });

    await ftClient.connect();
    console.log('Connected to "fintrack" database...');

    const schema = `
      -- 1. Create the Users table
      CREATE TABLE IF NOT EXISTS "users" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "email" varchar UNIQUE NOT NULL,
        "password" varchar NOT NULL,
        "name" varchar NOT NULL,
        "currency" varchar DEFAULT 'USD',
        "budgetCycle" varchar DEFAULT 'monthly',
        "createdAt" timestamp DEFAULT now(),
        "updatedAt" timestamp DEFAULT now()
      );

      -- 2. Create the Budgets table
      CREATE TABLE IF NOT EXISTS "budgets" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "category" varchar NOT NULL,
        "amount" decimal(12,2) NOT NULL,
        "period" varchar DEFAULT 'monthly',
        "month" int NOT NULL,
        "year" int NOT NULL,
        "color" varchar,
        "userId" uuid NOT NULL,
        "createdAt" timestamp DEFAULT now(),
        "updatedAt" timestamp DEFAULT now(),
        CONSTRAINT "FK_budgets_user" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
      );

      -- 3. Create the Transactions table
      CREATE TABLE IF NOT EXISTS "transactions" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "type" varchar NOT NULL,
        "category" varchar NOT NULL,
        "amount" decimal(12,2) NOT NULL,
        "date" timestamp NOT NULL,
        "description" text,
        "userId" uuid NOT NULL,
        "createdAt" timestamp DEFAULT now(),
        "updatedAt" timestamp DEFAULT now(),
        CONSTRAINT "FK_transactions_user" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
      );
    `;

    await ftClient.query(schema);
    console.log('All tables (users, budgets, transactions) created successfully.');
    await ftClient.end();
    console.log('DATABASE INITIALIZATION COMPLETE.');
  } catch (err) {
    console.error('INITIALIZATION FAILED:', err.message);
    process.exit(1);
  }
}

init();
