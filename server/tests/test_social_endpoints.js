import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function runTests() {
  console.log('🧪 Starting Likes, Bookmarks, and Comments Endpoint Tests...');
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

    // Test Case 1: Toggle Like on Prompt ID 1 (React UI Component Generator)
    console.log('\nTest Case 1: Toggle Like on Prompt ID 1');
    const likeRes1 = await postJson(`${baseUrl}/prompts/1/like`, {}, token);
    console.log('✅ Toggle 1 Status:', likeRes1.status);
    console.log('✅ Toggle 1 Response:', JSON.stringify(likeRes1.data));
    
    // Toggle again to restore initial state
    const likeRes2 = await postJson(`${baseUrl}/prompts/1/like`, {}, token);
    console.log('✅ Toggle 2 Status:', likeRes2.status);
    console.log('✅ Toggle 2 Response (Restored):', JSON.stringify(likeRes2.data));

    // Test Case 2: Toggle Bookmark on Prompt ID 1
    console.log('\nTest Case 2: Toggle Bookmark on Prompt ID 1');
    const bookRes1 = await postJson(`${baseUrl}/prompts/1/bookmark`, {}, token);
    console.log('✅ Toggle 1 Status:', bookRes1.status);
    console.log('✅ Toggle 1 Response:', JSON.stringify(bookRes1.data));
    
    const bookRes2 = await postJson(`${baseUrl}/prompts/1/bookmark`, {}, token);
    console.log('✅ Toggle 2 Status:', bookRes2.status);
    console.log('✅ Toggle 2 Response (Restored):', JSON.stringify(bookRes2.data));

    // Test Case 3: Create Comment on Prompt ID 1
    console.log('\nTest Case 3: Create Comment on Prompt ID 1');
    const createCommentRes = await postJson(`${baseUrl}/prompts/1/comments`, {
      comment: 'This is an automated test comment from Alice Miller.'
    }, token);
    console.log('✅ Status:', createCommentRes.status);
    console.log('✅ Response:', JSON.stringify(createCommentRes.data));
    const newCommentId = createCommentRes.data?.data?.comment?.id;

    // Test Case 4: Fetch Comments for Prompt ID 1 (Public)
    console.log('\nTest Case 4: Fetch Comments for Prompt ID 1');
    const fetchCommentsRes = await getJson(`${baseUrl}/prompts/1/comments`);
    console.log('✅ Status:', fetchCommentsRes.status);
    console.log('✅ Comments count:', fetchCommentsRes.data?.data?.comments?.length);
    console.log('✅ Latest comment content:', fetchCommentsRes.data?.data?.comments?.[0]?.comment);

    // Test Case 5: Attempt Delete Comment owned by another user (Expected 403)
    console.log('\nTest Case 5: Attempt Delete Comment owned by another user (Comment ID 1, owned by Bob Carter)');
    const failDelete = await deleteJson(`${baseUrl}/comments/1`, token);
    console.log('✅ Status:', failDelete.status);
    console.log('✅ Response:', JSON.stringify(failDelete.data));

    // Test Case 6: Delete Newly Created Comment (Authenticated - Expected 200)
    console.log('\nTest Case 6: Delete Newly Created Comment');
    const deleteRes = await deleteJson(`${baseUrl}/comments/${newCommentId}`, token);
    console.log('✅ Status:', deleteRes.status);
    console.log('✅ Response:', JSON.stringify(deleteRes.data));

  } catch (err) {
    console.error('❌ Unexpected test runner error:', err.message);
  } finally {
    await prisma.$disconnect();
    console.log('\n🏁 Likes, Bookmarks, and Comments verification completed.');
  }
}

runTests();
