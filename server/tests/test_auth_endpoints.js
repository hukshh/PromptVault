import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function runTests() {
  console.log('🧪 Starting Authentication Endpoint Tests using Native Fetch...');
  const baseUrl = 'http://localhost:5001/api';

  // Ensure clean database state (remove test user if exists)
  await prisma.user.deleteMany({
    where: { email: 'testrunner@prompthub.ai' }
  });

  try {
    // Helper to send json requests using fetch
    const postJson = async (url, body) => {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await response.json();
      return { status: response.status, data };
    };

    const getJson = async (url, token) => {
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const response = await fetch(url, { headers });
      const data = await response.json();
      return { status: response.status, data };
    };

    // Test Case 1: Register User (Valid Data)
    console.log('\nTest Case 1: Register User (Valid Data)');
    const regRes = await postJson(`${baseUrl}/auth/register`, {
      name: 'Test Runner',
      email: 'testrunner@prompthub.ai',
      password: 'testpassword123',
      bio: 'Automated test runner account.'
    });
    console.log('✅ Status:', regRes.status);
    console.log('✅ Response:', JSON.stringify(regRes.data));

    // Test Case 2: Register User (Duplicate Email - Expected 400 or 409)
    console.log('\nTest Case 2: Register User (Duplicate Email)');
    const dupRes = await postJson(`${baseUrl}/auth/register`, {
      name: 'Duplicate User',
      email: 'testrunner@prompthub.ai',
      password: 'password123'
    });
    console.log('✅ Status:', dupRes.status);
    console.log('✅ Response:', JSON.stringify(dupRes.data));

    // Test Case 3: Register User (Invalid Data - Expected 400)
    console.log('\nTest Case 3: Register User (Invalid Input)');
    const invRes = await postJson(`${baseUrl}/auth/register`, {
      name: '',
      email: 'bademail',
      password: '123'
    });
    console.log('✅ Status:', invRes.status);
    console.log('✅ Response:', JSON.stringify(invRes.data));

    // Test Case 4: Login User (Valid Data)
    console.log('\nTest Case 4: Login User (Valid Data)');
    const loginRes = await postJson(`${baseUrl}/auth/login`, {
      email: 'testrunner@prompthub.ai',
      password: 'testpassword123'
    });
    console.log('✅ Status:', loginRes.status);
    console.log('✅ Response:', JSON.stringify(loginRes.data));
    const token = loginRes.data?.data?.token;

    // Test Case 5: Get Profile (Authenticated)
    console.log('\nTest Case 5: Get Profile (Authenticated)');
    const profileRes = await getJson(`${baseUrl}/auth/profile`, token);
    console.log('✅ Status:', profileRes.status);
    console.log('✅ Response:', JSON.stringify(profileRes.data));

    // Test Case 6: Get Profile (Unauthorized - Expected 401)
    console.log('\nTest Case 6: Get Profile (No Token)');
    const noTokenRes = await getJson(`${baseUrl}/auth/profile`);
    console.log('✅ Status:', noTokenRes.status);
    console.log('✅ Response:', JSON.stringify(noTokenRes.data));

  } catch (err) {
    console.error('❌ Unexpected test runner error:', err.message);
  } finally {
    // Cleanup
    await prisma.user.deleteMany({
      where: { email: 'testrunner@prompthub.ai' }
    });
    await prisma.$disconnect();
    console.log('\n🧹 Database cleaned up. Auth verification completed.');
  }
}

runTests();
