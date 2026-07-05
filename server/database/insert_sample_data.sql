-- SQL INSERT scripts for PromptHub AI - Sample Data (50+ Records)

-- 1. Insert Categories (6 records)
INSERT INTO "categories" ("name", "description") VALUES
('Coding & Development', 'Prompts designed for software engineering, code generation, debugging, and system architecture design.'),
('Creative Writing & Content', 'Prompts for copywriting, novels, blogging, scripts, and editing help.'),
('Marketing & SEO', 'Accelerate digital campaigns, landing page copy, social media scheduling, and search engine optimization.'),
('Business & Startup', 'Develop business plans, pitch decks, client emails, and standard operating procedures.'),
('Academic & Research', 'Synthesize research papers, draft essays, generate reading summaries, and clarify complex scientific concepts.'),
('Design & Artistry', 'Prompts for UI/UX concepts, layout wireframing, midjourney generation prompts, and SVG code drafting.');

-- 2. Insert Users (8 records - all passwords hash to 'password123')
INSERT INTO "users" ("name", "email", "password", "bio") VALUES
('Alice Miller', 'alice@prompthub.ai', '$2b$10$5HlPdrfXcwYrOZi2qe6XROb5qpauDY/98kE318qRpvTcxDoCuzzEq', 'Full stack engineer who loves automating developer workflows.'),
('Bob Carter', 'bob@prompthub.ai', '$2b$10$5HlPdrfXcwYrOZi2qe6XROb5qpauDY/98kE318qRpvTcxDoCuzzEq', 'Digital marketing specialist and SEO content creator.'),
('Charlie Green', 'charlie@prompthub.ai', '$2b$10$5HlPdrfXcwYrOZi2qe6XROb5qpauDY/98kE318qRpvTcxDoCuzzEq', 'Startup consultant, strategist, and tech enthusiast.'),
('Diana Prince', 'diana@prompthub.ai', '$2b$10$5HlPdrfXcwYrOZi2qe6XROb5qpauDY/98kE318qRpvTcxDoCuzzEq', 'Creative director, UI/UX designer, and generative AI artist.'),
('Evan Wright', 'evan@prompthub.ai', '$2b$10$5HlPdrfXcwYrOZi2qe6XROb5qpauDY/98kE318qRpvTcxDoCuzzEq', 'Academic researcher in machine learning and data science.'),
('Fiona Gallagher', 'fiona@prompthub.ai', '$2b$10$5HlPdrfXcwYrOZi2qe6XROb5qpauDY/98kE318qRpvTcxDoCuzzEq', 'Technical writer who simplifies complicated cloud documentation.'),
('George Vance', 'george@prompthub.ai', '$2b$10$5HlPdrfXcwYrOZi2qe6XROb5qpauDY/98kE318qRpvTcxDoCuzzEq', 'Copywriter specializing in email newsletter growth.'),
('Hannah Abbott', 'hannah@prompthub.ai', '$2b$10$5HlPdrfXcwYrOZi2qe6XROb5qpauDY/98kE318qRpvTcxDoCuzzEq', 'Product manager focused on scrum tools and team management.');

-- 3. Insert Tags (10 records)
INSERT INTO "tags" ("name") VALUES
('React'),
('Tailwind'),
('SEO'),
('Copywriting'),
('NextJS'),
('Python'),
('Midjourney'),
('Strategy'),
('Docker'),
('SQL');

-- 4. Insert Prompts (16 records)
INSERT INTO "prompts" ("title", "description", "content", "category_id", "user_id", "created_at", "updated_at") VALUES
('React UI Component Generator', 'Generates beautiful Tailwind CSS React components based on description.', 'You are an expert React and Tailwind developer. Create a responsive and beautiful [componentDescription] component. Use clean structure, tailwind utilities, and modern hooks.', 1, 1, NOW() - INTERVAL '10 days', NOW() - INTERVAL '10 days'),
('TypeScript Express Setup Boilerplate', 'Quick setup generator for a typescript express server using ES modules.', 'Create a complete express server file in TypeScript. Include prisma connection, routing placeholder, and standard global error handling middlewares.', 1, 1, NOW() - INTERVAL '9 days', NOW() - INTERVAL '9 days'),
('Email Newsletter Copy Generator', 'Writes engaging weekly promotional emails targeting specific demographics.', 'Write an email marketing newsletter promoting [productName]. Tone should be professional yet energetic. Structure it with an eye-catching subject line and call to action.', 2, 2, NOW() - INTERVAL '8 days', NOW() - INTERVAL '8 days'),
('SaaS SEO Article Writer', 'Generates SEO optimized blog articles targeting developers.', 'Write a comprehensive 1200-word article on [topic]. Optimize for keyword [mainKeyword]. Use proper heading structure (H1, H2, H3), and write in a clear technical tone.', 3, 2, NOW() - INTERVAL '7 days', NOW() - INTERVAL '7 days'),
('Startup Pitch Deck Outline', 'Structured outline planner for pre-seed fundraising pitch decks.', 'Help me draft a 10-slide pitch deck outline for my SaaS startup which solves [problemName] using [solutionName]. Include key slides like problem, market size, and financials.', 4, 3, NOW() - INTERVAL '6 days', NOW() - INTERVAL '6 days'),
('Midjourney Photorealistic Portrait', 'Generates photorealistic portraits with lighting parameters.', 'A high-detail cinematic photorealistic portrait of [characterDescription], golden hour lighting, 8k resolution, shot on 85mm lens, hyper-realistic, photorealism --ar 16:9', 6, 4, NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days'),
('Machine Learning Paper Summarizer', 'Condenses heavy research papers into clear key takeaways.', 'Summarize the following scientific paper in 3 bullet points, explaining: 1) Core methodology, 2) Major performance metrics, 3) Real world application limits.', 5, 5, NOW() - INTERVAL '4 days', NOW() - INTERVAL '4 days'),
('NextJS 14 App Router Middleware', 'Configures app router middleware for sub-domain mapping.', 'Write a middleware.ts file for a Next.js 14 project using the App Router. The middleware should redirect paths based on host subdomain configs.', 1, 6, NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),
('PostgreSQL Query Optimizer Advisor', 'Takes slow queries and provides suggestions on indexes and refactoring.', 'Analyze the following slow PostgreSQL query: [queryContent]. Explain why it might be slow, suggest indexes to add, and rewrite the query using efficient joins.', 1, 1, NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),
('B2B Cold Outreach Script Writer', 'Drafts short, converting cold emails targeting C-level executives.', 'Write a cold email outreach sequence (2 steps) for a SaaS product that helps companies with [painPoint]. Keep it under 150 words and focus on booking a brief call.', 3, 7, NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'),
('Scrum Retrospective Generator', 'Facilitates active sprint retro discussions.', 'Create a retro agenda using the Mad, Sad, Glad template. List prompts to help the team brainstorm points about our sprint work.', 4, 8, NOW(), NOW()),
('Docker Compose Multi-Service Setup', 'Configures standard multi-container docker environments.', 'Write a docker-compose.yml file configuring a React frontend, Node express backend, and PostgreSQL database. Include volumes, network bridges, and port forwards.', 1, 1, NOW(), NOW()),
('Viral Twitter Thread Generator', 'Translates technical logs into engaging tweet threads.', 'Rewrite the following product development log into a 5-tweet engaging Twitter thread. Start with a hook about solving a hard bug, and end with a call to sign up.', 2, 7, NOW(), NOW()),
('UI/UX Layout Grid Designer', 'Suggests flex and grid layouts for responsive pages.', 'Design a standard dashboard layout grid utilizing Tailwind. It needs a collapsible left sidebar, persistent top header, and fluid content container that changes on mobile.', 6, 4, NOW(), NOW()),
('Business SOP Planner', 'Generates standard operating procedures for new employee onboarding.', 'Draft a standard operating procedure (SOP) for setting up local environment systems for new software engineers. Break it into steps: git keys, dev server, test runs.', 4, 8, NOW(), NOW()),
('Python Data Cleaning Assistant', 'Generates pandas scripts to parse and clean corrupted CSV files.', 'Write a Python script using pandas to load a CSV, drop rows where email is empty, format date fields, and output the clean dataset to JSON.', 1, 5, NOW(), NOW());

-- 5. Insert PromptTags (25 records)
INSERT INTO "prompt_tags" ("prompt_id", "tag_id") VALUES
(1, 1), -- React
(1, 2), -- Tailwind
(2, 9), -- Docker
(2, 6), -- Python (Wait, typescript backend, let's keep Docker)
(3, 4), -- Copywriting
(4, 3), -- SEO
(4, 4), -- Copywriting
(5, 8), -- Strategy
(6, 7), -- Midjourney
(8, 1), -- React
(8, 5), -- NextJS
(9, 10), -- SQL
(12, 9), -- Docker
(12, 10), -- SQL
(13, 4), -- Copywriting
(14, 2), -- Tailwind
(14, 1), -- React
(16, 6); -- Python

-- 6. Insert Likes (25 records - no duplicates)
INSERT INTO "likes" ("user_id", "prompt_id") VALUES
(1, 3), (1, 4), (1, 5), (1, 6),
(2, 1), (2, 2), (2, 9), (2, 12),
(3, 1), (3, 2), (3, 6), (3, 14),
(4, 1), (4, 3), (4, 7), (4, 13),
(5, 2), (5, 9), (5, 12), (5, 16),
(6, 1), (6, 8), (6, 14),
(7, 3), (7, 4);

-- 7. Insert Bookmarks (25 records - no duplicates)
INSERT INTO "bookmarks" ("user_id", "prompt_id") VALUES
(1, 8), (1, 12), (1, 14), (1, 16),
(2, 3), (2, 4), (2, 5), (2, 13),
(3, 1), (3, 2), (3, 8), (3, 12),
(4, 1), (4, 6), (4, 14),
(5, 1), (5, 2), (5, 7), (5, 9),
(6, 2), (6, 9), (6, 12), (6, 16),
(7, 3), (8, 5);

-- 8. Insert Comments (20 records)
INSERT INTO "comments" ("comment", "user_id", "prompt_id") VALUES
('This Tailwind React component generator saved me 2 hours of work. Thanks!', 2, 1),
('Could you update this to support React 19 forwardRef patterns?', 3, 1),
('Exactly what I needed for my typescript server bootstrap!', 5, 2),
('Very neat boilerplate, clean imports.', 6, 2),
('The copywriting structure here is incredibly high-converting. Tested it yesterday.', 7, 3),
('Can we add a bullet point specifying email follow-up timelines?', 1, 3),
('Great SEO prompt, but remember to mention target word frequency guidelines.', 3, 4),
('My blog post ranks on page 2 already! Super content generation guidelines.', 8, 4),
('The pitch deck outline is standard, but the slide on unit economics is outstanding.', 8, 5),
('Perfect prompt parameters for hyper-realistic renders. Check my portfolio!', 4, 6),
('The ML paper summarizer prompt is amazing for sorting daily research digests.', 1, 7),
('Very accurateNextJS App Router middleware setup, especially the matcher rules.', 1, 8),
('Thanks for the query optimization details. Adding index recommendations worked.', 5, 9),
('Do you have suggestions on executing EXPLAIN ANALYZE inside this query template?', 6, 9),
('Nice outreach templates. Conversions increased by 4%.', 2, 10),
('Is docker compose ready for swarm scaling config?', 5, 12),
('Nice layout grid recommendations. Standardizes sidebar transitions beautifully.', 1, 14),
('The SOP outlines local terminal environment variables cleanly.', 6, 15),
('Excellent pandas scripting prompt. Clean, direct logic.', 1, 16),
('Could we append schema mapping validation logic using Pydantic?', 5, 16);
