import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function runQueries() {
  console.log('🧪 Testing Advanced SQL Queries against seeded PostgreSQL database...\n');

  const q1 = `
    SELECT 
        p.id AS prompt_id,
        p.title,
        c.name AS category_name,
        u.name AS author_name,
        COUNT(l.id) AS likes_count
    FROM prompts p
    JOIN categories c ON p.category_id = c.id
    JOIN users u ON p.user_id = u.id
    LEFT JOIN likes l ON p.id = l.prompt_id
    GROUP BY p.id, p.title, c.name, u.name
    ORDER BY likes_count DESC, p.created_at DESC
    LIMIT 3;
  `;

  const q2 = `
    SELECT 
        c.name AS category_name,
        COUNT(DISTINCT p.id) AS total_prompts,
        COUNT(DISTINCT l.id) AS total_likes,
        ROUND(COALESCE(COUNT(DISTINCT l.id)::NUMERIC / NULLIF(COUNT(DISTINCT p.id), 0), 0), 2) AS avg_likes_per_prompt
    FROM categories c
    LEFT JOIN prompts p ON c.id = p.category_id
    LEFT JOIN likes l ON p.id = l.prompt_id
    GROUP BY c.id, c.name
    ORDER BY total_prompts DESC LIMIT 3;
  `;

  const q3 = `
    SELECT 
        u.name AS user_name,
        COUNT(DISTINCT p.id) AS prompts_created,
        COUNT(DISTINCT l.id) AS prompts_liked,
        COUNT(DISTINCT b.id) AS prompts_bookmarked
    FROM users u
    LEFT JOIN prompts p ON u.id = p.user_id
    LEFT JOIN likes l ON u.id = l.user_id
    LEFT JOIN bookmarks b ON u.id = b.user_id
    GROUP BY u.id, u.name
    ORDER BY (COUNT(DISTINCT p.id) + COUNT(DISTINCT l.id) + COUNT(DISTINCT b.id)) DESC LIMIT 3;
  `;

  const q4 = `
    SELECT 
        t2.name AS related_tag,
        COUNT(*) AS co_occurrence_count
    FROM prompt_tags pt1
    JOIN prompt_tags pt2 ON pt1.prompt_id = pt2.prompt_id AND pt1.tag_id <> pt2.tag_id
    JOIN tags t1 ON pt1.tag_id = t1.id
    JOIN tags t2 ON pt2.tag_id = t2.id
    WHERE t1.name = 'React'
    GROUP BY t2.name
    ORDER BY co_occurrence_count DESC, t2.name ASC
    LIMIT 3;
  `;

  const q5 = `
    SELECT 
        p.title,
        c.name AS category_name,
        COUNT(pt.tag_id) AS matching_tags_count
    FROM prompts p
    JOIN categories c ON p.category_id = c.id
    JOIN prompt_tags pt ON p.id = pt.prompt_id
    JOIN tags t ON pt.tag_id = t.id
    WHERE t.name IN ('React', 'Tailwind', 'NextJS')
    GROUP BY p.id, p.title, c.name
    HAVING COUNT(pt.tag_id) >= 1
    ORDER BY matching_tags_count DESC, p.created_at DESC LIMIT 3;
  `;

  try {
    const res1 = await prisma.$queryRawUnsafe(q1);
    console.log('Query 1 (Trending Prompts) Success. Sample:', res1[0]);

    const res2 = await prisma.$queryRawUnsafe(q2);
    console.log('Query 2 (Category Breakdown) Success. Sample:', res2[0]);

    const res3 = await prisma.$queryRawUnsafe(q3);
    console.log('Query 3 (User Engagement) Success. Sample:', res3[0]);

    const res4 = await prisma.$queryRawUnsafe(q4);
    console.log('Query 4 (Tag Co-occurrence) Success. Sample:', res4[0]);

    const res5 = await prisma.$queryRawUnsafe(q5);
    console.log('Query 5 (Tag Search Rank) Success. Sample:', res5[0]);
    
    console.log('\n🎉 All 5 advanced SQL queries executed successfully!');
  } catch (error) {
    console.error('❌ SQL Query execution error:', error);
    process.exit(1);
  }
}

runQueries()
  .finally(async () => {
    await prisma.$disconnect();
  });
