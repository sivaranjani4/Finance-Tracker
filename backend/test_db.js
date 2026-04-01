const { Client } = require('pg');
async function test() {
  const client = new Client({
    host: '127.0.0.1',
    port: 5432,
    user: 'siva4',
    password: 'siva4',
    database: 'fintrack',
  });
  try {
    await client.connect();
    console.log('SUCCESS: Connected to database fintrack');
    await client.end();
  } catch (err) {
    console.error('FAILURE: Could not connect to fintrack');
    console.error(err.message);
    process.exit(1);
  }
}
test();
