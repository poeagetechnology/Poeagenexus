import { prisma } from '../config/prisma.js';
import { uniqueSlug } from './jobService.js';

const publicFields = {
  slug: true, title: true, excerpt: true, body: true, category: true, metaTitle: true, metaDescription: true,
  authorName: true, authorTitle: true, authorUrl: true, publishedAt: true, updatedAt: true,
};
const live = { status: 'PUBLISHED' };

export const listPublishedPosts = () =>
  prisma.blogPost.findMany({ where: live, select: publicFields, orderBy: { publishedAt: 'desc' }, take: 200 });
export const findPublishedPost = (slug) => prisma.blogPost.findFirst({ where: { slug, ...live }, select: publicFields });

export async function savePost(data, adminUserId, existing) {
  const slug = await uniqueSlug('blogPost', data.slug ?? existing?.slug ?? data.title, existing?.id);
  const publishedAt = existing?.publishedAt ?? (data.status === 'PUBLISHED' ? new Date() : null);
  const values = { ...data, slug, publishedAt };
  return existing
    ? prisma.blogPost.update({ where: { id: existing.id }, data: values })
    : prisma.blogPost.create({ data: { ...values, createdById: adminUserId } });
}
