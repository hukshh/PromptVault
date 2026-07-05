import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function runTests() {
  console.log('🧪 Starting Category Endpoint Tests using Native Fetch...');
  const baseUrl = 'http://localhost:5001/api';

  try {
    // 1. Get JWT Token by logging in Alice
    console.log('Logging in Alice Miller to fetch authentication token...');
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'alice@prompthub.ai', password: 'password123' })
    });
    const loginData = await loginRes.json();
    console.log('Login Response:', JSON.stringify(loginData));
    const token = loginData.data?.token;
    console.log('✅ Token obtained:', token ? 'SUCCESS' : 'FAILED');

    // Helper functions
    const getJson = async (url) => {
      const res = await fetch(url);
      return { status: res.status, data: await res.json() };
    };

    const postJson = async (url, body, jwt) => {
      const headers = { 'Content-Type': 'application/json' };
      if (jwt) headers['Authorization'] = `Bearer ${jwt}`;
      const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
      return { status: res.status, data: await res.json() };
    };

    const putJson = async (url, body, jwt) => {
      const headers = { 'Content-Type': 'application/json' };
      if (jwt) headers['Authorization'] = `Bearer ${jwt}`;
      const res = await fetch(url, { method: 'PUT', headers, body: JSON.stringify(body) });
      return { status: res.status, data: await res.json() };
    };

    const deleteJson = async (url, jwt) => {
      const headers = {};
      if (jwt) headers['Authorization'] = `Bearer ${jwt}`;
      const res = await fetch(url, { method: 'DELETE', headers });
      return { status: res.status, data: await res.json() };
    };

    if (!token) {
      console.log('❌ Skipping authenticated tests because login failed.');
      return;
    }

    // Test Case 1: Fetch All Categories (Public)
    console.log('\nTest Case 1: Fetch All Categories (Public)');
    const allCats = await getJson(`${baseUrl}/categories`);
    console.log('✅ Status:', allCats.status);
    console.log('✅ Found categories count:', allCats.data?.data?.categories?.length);

    // Test Case 2: Create Category (No Token - Expected 401)
    console.log('\nTest Case 2: Create Category (No Token)');
    const noTokenCreate = await postJson(`${baseUrl}/categories`, { name: 'Unauthorized Category' });
    console.log('✅ Status:', noTokenCreate.status);
    console.log('✅ Response:', JSON.stringify(noTokenCreate.data));

    // Test Case 3: Create Category (Authenticated - Expected 201)
    console.log('\nTest Case 3: Create Category (Authenticated)');
    const createRes = await postJson(`${baseUrl}/categories`, {
      name: 'Mobile Development',
      description: 'Prompts tailored for iOS, Swift, Kotlin, and Flutter.'
    }, token);
    console.log('✅ Status:', createRes.status);
    console.log('✅ Response:', JSON.stringify(createRes.data));
    const newCatId = createRes.data?.data?.category?.id;

    // Test Case 4: Fetch Single Category (Public)
    console.log('\nTest Case 4: Fetch Single Category');
    const singleCat = await getJson(`${baseUrl}/categories/${newCatId}`);
    console.log('✅ Status:', singleCat.status);
    console.log('✅ Response:', JSON.stringify(singleCat.data));

    // Test Case 5: Update Category (Authenticated - Expected 200)
    console.log('\nTest Case 5: Update Category (Authenticated)');
    const updateRes = await putJson(`${baseUrl}/categories/${newCatId}`, {
      name: 'Android & iOS Development',
      description: 'Prompts tailored for native and cross-platform mobile apps.'
    }, token);
    console.log('✅ Status:', updateRes.status);
    console.log('✅ Response:', JSON.stringify(updateRes.data));

    // Test Case 6: Attempt Delete Category with active prompts (Expected 400)
    console.log('\nTest Case 6: Attempt Delete Category with active prompts');
    // Fetch Coding category (ID 1 in seeded data)
    const failDelete = await deleteJson(`${baseUrl}/categories/1`, token);
    console.log('✅ Status:', failDelete.status);
    console.log('✅ Response:', JSON.stringify(failDelete.data));

    // Test Case 7: Delete Newly Created Category (Authenticated - Expected 200)
    console.log('\nTest Case 7: Delete Newly Created Category');
    const deleteRes = await deleteJson(`${baseUrl}/categories/${newCatId}`, token);
    console.log('✅ Status:', deleteRes.status);
    console.log('✅ Response:', JSON.stringify(deleteRes.data));

  } catch (err) {
    console.error('❌ Unexpected test runner error:', err.message);
  } finally {
    await prisma.$disconnect();
    console.log('\n🏁 Category verification completed.');
  }
}

runTests();
