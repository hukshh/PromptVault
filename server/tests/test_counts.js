import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('📊 Fetching current record counts...');
  const usersCount = await prisma.user.count();
  const categoriesCount = await prisma.category.count();
  const promptsCount = await prisma.prompt.count();
  const likesCount = await prisma.like.count();
  const bookmarksCount = await prisma.bookmark.count();
  const tagsCount = await prisma.tag.count();
  const promptTagsCount = await prisma.promptTag.count();
  const commentsCount = await prisma.comment.count();

  console.log('------------------------------------');
  console.log(`users       : ${usersCount}`);
  console.log(`categories  : ${categoriesCount}`);
  console.log(`prompts     : ${promptsCount}`);
  console.log(`likes       : ${likesCount}`);
  console.log(`bookmarks   : ${bookmarksCount}`);
  console.log(`tags        : ${tagsCount}`);
  console.log(`prompt_tags : ${promptTagsCount}`);
  console.log(`comments    : ${commentsCount}`);
  console.log('------------------------------------');
}

main()
  .catch((e) => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
