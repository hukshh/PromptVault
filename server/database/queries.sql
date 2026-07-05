-- Mandated Advanced SQL Queries for PromptHub AI DBMS Evaluation

-- =========================================================================
-- QUERY 1: Trending Prompts by Likes Count (JOIN, GROUP BY, ORDER BY, Aggregate, Filter)
-- Description: Retrieves the top 10 most popular prompts based on aggregate likes count, 
-- including the prompt's category, creator, and total likes.
-- =========================================================================
SELECT 
    p.id AS prompt_id,
    p.title,
    p.description,
    c.name AS category_name,
    u.name AS author_name,
    COUNT(l.id) AS likes_count
FROM prompts p
JOIN categories c ON p.category_id = c.id
JOIN users u ON p.user_id = u.id
LEFT JOIN likes l ON p.id = l.prompt_id
GROUP BY p.id, p.title, p.description, c.name, u.name
ORDER BY likes_count DESC, p.created_at DESC
LIMIT 10;


-- =========================================================================
-- QUERY 2: Category Aggregations & Average Popularity (JOIN, GROUP BY, ORDER BY, Aggregate, Rounding)
-- Description: Calculates total prompts, total likes, and average likes per prompt 
-- for each category, sorting by total prompts to show category market share.
-- =========================================================================
SELECT 
    c.id AS category_id,
    c.name AS category_name,
    COUNT(DISTINCT p.id) AS total_prompts,
    COUNT(DISTINCT l.id) AS total_likes,
    ROUND(COALESCE(COUNT(DISTINCT l.id)::NUMERIC / NULLIF(COUNT(DISTINCT p.id), 0), 0), 2) AS avg_likes_per_prompt
FROM categories c
LEFT JOIN prompts p ON c.id = p.category_id
LEFT JOIN likes l ON p.id = l.prompt_id
GROUP BY c.id, c.name
ORDER BY total_prompts DESC;


-- =========================================================================
-- QUERY 3: User Engagement Matrix (JOIN, GROUP BY, ORDER BY, Multiple Aggregations)
-- Description: Aggregates total prompts created, likes given, and bookmarks saved 
-- by each user, ordering by total activity to track active contributors.
-- =========================================================================
SELECT 
    u.id AS user_id,
    u.name AS user_name,
    u.email,
    COUNT(DISTINCT p.id) AS prompts_created,
    COUNT(DISTINCT l.id) AS prompts_liked,
    COUNT(DISTINCT b.id) AS prompts_bookmarked
FROM users u
LEFT JOIN prompts p ON u.id = p.user_id
LEFT JOIN likes l ON u.id = l.user_id
LEFT JOIN bookmarks b ON u.id = b.user_id
GROUP BY u.id, u.name, u.email
ORDER BY (COUNT(DISTINCT p.id) + COUNT(DISTINCT l.id) + COUNT(DISTINCT b.id)) DESC;


-- =========================================================================
-- QUERY 4: Tag Co-occurrence Analysis (Self-Join, JOIN, GROUP BY, Filter, Aggregation)
-- Description: Identifies other tags frequently associated with prompts tagged with 'React' 
-- to recommend related tags in the marketplace UI.
-- =========================================================================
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
LIMIT 5;


-- =========================================================================
-- QUERY 5: Search & Relevance Rank by Multi-Tag Overlap (JOIN, GROUP BY, HAVING, Aggregate, Filtering)
-- Description: Queries prompts matching search tags ('React', 'Tailwind', 'NextJS') 
-- and ranks results based on the number of tag matches.
-- =========================================================================
SELECT 
    p.id AS prompt_id,
    p.title,
    p.description,
    c.name AS category_name,
    u.name AS author_name,
    COUNT(pt.tag_id) AS matching_tags_count
FROM prompts p
JOIN categories c ON p.category_id = c.id
JOIN users u ON p.user_id = u.id
JOIN prompt_tags pt ON p.id = pt.prompt_id
JOIN tags t ON pt.tag_id = t.id
WHERE t.name IN ('React', 'Tailwind', 'NextJS')
GROUP BY p.id, p.title, p.description, c.name, u.name
HAVING COUNT(pt.tag_id) >= 1
ORDER BY matching_tags_count DESC, p.created_at DESC;
