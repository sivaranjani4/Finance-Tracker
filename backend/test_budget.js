async function testBudget() {
  try {
    // 1. Login to get token
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123'
      })
    });
    const { access_token } = await loginRes.json();
    console.log('Logged in successfully');

    // 2. Create budget
    const budgetRes = await fetch('http://localhost:5000/api/budgets', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${access_token}`
      },
      body: JSON.stringify({
        category: 'Food & Dining',
        amount: 500,
        month: 4,
        year: 2026,
        color: '#6366f1'
      })
    });
    const budgetData = await budgetRes.json();
    if (budgetRes.status !== 201) {
      console.error('BUDGET_CREATE_FAILED:', budgetData);
      process.exit(1);
    }
    console.log('Budget created successfully:', budgetData);
  } catch (err) {
    console.error('FETCH_TEST_FAILED:', err.message);
    process.exit(1);
  }
}
testBudget();
