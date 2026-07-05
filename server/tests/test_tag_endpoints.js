import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function runTests() {
  console.log('🧪 Starting Tag Endpoint Tests using Native Fetch...');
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

    // Test Case 1: Fetch All Tags (Public)
    console.log('\nTest Case 1: Fetch All Tags (Public)');
    const allTags = await getJson(`${baseUrl}/tags`);
    console.log('✅ Status:', allTags.status);
    console.log('✅ Found tags count:', allTags.data?.data?.tags?.length);

    // Test Case 2: Create Tag (No Token - Expected 401)
    console.log('\nTest Case 2: Create Tag (No Token)');
    const noTokenCreate = await postJson(`${baseUrl}/tags`, { name: 'unauthorized-tag' });
    console.log('✅ Status:', noTokenCreate.status);
    console.log('✅ Response:', JSON.stringify(noTokenCreate.data));

    // Test Case 3: Create Tag (Authenticated - Expected 201)
    console.log('\nTest Case 3: Create Tag (Authenticated)');
    const createRes = await postJson(`${baseUrl}/tags`, {
      name: 'Kubernetes'
    }, token);
    console.log('✅ Status:', createRes.status);
    console.log('✅ Response:', JSON.stringify(createRes.data));
    const newTagId = createRes.data?.data?.tag?.id;

    // Test Case 4: Fetch Single Tag (Public)
    console.log('\nTest Case 4: Fetch Single Tag');
    const singleTag = await getJson(`${baseUrl}/tags/${newTagId}`);
    console.log('✅ Status:', singleTag.status);
    console.log('✅ Response:', JSON.stringify(singleTag.data));

    // Test Case 5: Update Tag (Authenticated - Expected 200)
    console.log('\nTest Case 5: Update Tag (Authenticated)');
    const updateRes = await putJson(`${baseUrl}/tags/${newTagId}`, {
      name: 'K8s'
    }, token);
    console.log('✅ Status:', updateRes.status);
    console.log('✅ Response:', JSON.stringify(updateRes.data));

    // Test Case 6: Delete Newly Created Tag (Authenticated - Expected 200)
    console.log('\nTest Case 6: Delete Newly Created Tag');
    const deleteRes = await deleteJson(`${baseUrl}/tags/${newTagId}`, token);
    console.log('✅ Status:', deleteRes.status);
    console.log('✅ Response:', JSON.stringify(deleteRes.data));

  } catch (err) {
    console.error('❌ Unexpected test runner error:', err.message);
  } finally {
    await prisma.$disconnect();
    console.log('\n🏁 Tag verification completed.');
  }
}

runTests();
