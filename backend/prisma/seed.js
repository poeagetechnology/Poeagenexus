// Loads the launch articles into blog_posts. Existing slugs are left untouched,
// so running it again never overwrites edits made in the admin area.
import { readFile } from 'node:fs/promises';
import { prisma } from '../config/prisma.js';

const file = new URL('../../frontend/src/data/articles.json', import.meta.url);
const articles = JSON.parse(await readFile(file, 'utf8'));
const { count } = await prisma.blogPost.createMany({
  data: articles.map(({ updatedAt: _u, ...a }) => ({ ...a, publishedAt: new Date(a.publishedAt), status: 'PUBLISHED' })),
  skipDuplicates: true,
});
console.log(`${count} article(s) added, ${articles.length - count} already present.`);
await prisma.$disconnect();
