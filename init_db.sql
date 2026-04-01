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
  "type" varchar NOT NULL, -- 'income' or 'expense'
  "category" varchar NOT NULL,
  "amount" decimal(12,2) NOT NULL,
  "date" timestamp NOT NULL,
  "description" text,
  "userId" uuid NOT NULL,
  "createdAt" timestamp DEFAULT now(),
  "updatedAt" timestamp DEFAULT now(),
  CONSTRAINT "FK_transactions_user" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
);
