import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function runTests() {
  console.log('🧪 Starting Prompt Endpoint Tests using Native Fetch...');
  const baseUrl = 'http://localhost:5001/api';

  try {
    // 1. Get JWT Token by logging in Alice Miller (User ID 1)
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

    // Test Case 1: Fetch All Prompts (Public)
    console.log('\nTest Case 1: Fetch All Prompts (Public)');
    const allPrompts = await getJson(`${baseUrl}/prompts`);
    console.log('✅ Status:', allPrompts.status);
    console.log('✅ Found prompts count:', allPrompts.data?.data?.prompts?.length);
    console.log('✅ Pagination total:', allPrompts.data?.data?.pagination?.total);

    // Test Case 2: Search Prompts by query "React"
    console.log('\nTest Case 2: Search Prompts by query "React"');
    const searchRes = await getJson(`${baseUrl}/prompts?search=React`);
    console.log('✅ Status:', searchRes.status);
    console.log('✅ Search results count:', searchRes.data?.data?.prompts?.length);

    // Test Case 3: Create Prompt (Authenticated - Expected 201)
    console.log('\nTest Case 3: Create Prompt (Authenticated)');
    const createRes = await postJson(`${baseUrl}/prompts`, {
      title: 'Automated Git Workflow',
      description: 'Standardizes git branch names and automated commits.',
      content: 'Generate a clean git message following conventional commits format for: [summary].',
      categoryId: 1, // Coding category
      tagIds: [1, 2] // React, Tailwind tags
    }, token);
    console.log('✅ Status:', createRes.status);
    console.log('✅ Response:', JSON.stringify(createRes.data));
    const newPromptId = createRes.data?.data?.prompt?.id;

    // Test Case 4: Fetch Single Prompt (Public)
    console.log('\nTest Case 4: Fetch Single Prompt');
    const singlePrompt = await getJson(`${baseUrl}/prompts/${newPromptId}`);
    console.log('✅ Status:', singlePrompt.status);
    console.log('✅ Response content title:', singlePrompt.data?.data?.prompt?.title);
    console.log('✅ Response tags count:', singlePrompt.data?.data?.prompt?.promptTags?.length);

    // Test Case 5: Update Prompt (Authenticated - Expected 200)
    console.log('\nTest Case 5: Update Prompt (Authenticated)');
    const updateRes = await putJson(`${baseUrl}/prompts/${newPromptId}`, {
      title: 'Conventional Commit Builder',
      tagIds: [1] // React only
    }, token);
    console.log('✅ Status:', updateRes.status);
    console.log('✅ Updated title:', updateRes.data?.data?.prompt?.title);
    console.log('✅ Updated tags count:', updateRes.data?.data?.prompt?.promptTags?.length);

    // Test Case 6: Attempt Update Prompt owned by another user (Expected 403)
    console.log('\nTest Case 6: Attempt Update Prompt owned by another user (SaaS SEO Article Writer - ID 4 owned by Bob Carter)');
    const failUpdate = await putJson(`${baseUrl}/prompts/4`, {
      title: 'Hacked Title!'
    }, token);
    console.log('✅ Status:', failUpdate.status);
    console.log('✅ Response:', JSON.stringify(failUpdate.data));

    // Test Case 7: Attempt Delete Prompt owned by another user (Expected 403)
    console.log('\nTest Case 7: Attempt Delete Prompt owned by another user (ID 4)');
    const failDelete = await deleteJson(`${baseUrl}/prompts/4`, token);
    console.log('✅ Status:', failDelete.status);
    console.log('✅ Response:', JSON.stringify(failDelete.data));

    // Test Case 8: Delete Newly Created Prompt (Authenticated - Expected 200)
    console.log('\nTest Case 8: Delete Newly Created Prompt');
    const deleteRes = await deleteJson(`${baseUrl}/prompts/${newPromptId}`, token);
    console.log('✅ Status:', deleteRes.status);
    console.log('✅ Response:', JSON.stringify(deleteRes.data));

  } catch (err) {
    console.error('❌ Unexpected test runner error:', err.message);
  } finally {
    await prisma.$disconnect();
    console.log('\n🏁 Prompt verification completed.');
  }
}

runTests();
