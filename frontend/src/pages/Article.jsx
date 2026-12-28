import { useParams } from 'react-router';
import { Seo } from '../seo/Seo.jsx';
import { article } from '../seo/schema.js';
import { Breadcrumbs } from '../components/Breadcrumbs.jsx';
import { CtaBand } from '../components/CtaBand.jsx';
import { headingId, headingsOf, Markdown } from '../components/RichText.jsx';
import { ArticleRow } from '../sections/ArticleList.jsx';
import { useContentItem } from '../hooks/useContent.js';
import { company } from '../data/company.js';
import { formatDate, readingMinutes } from '../utils/format.js';
import { Loading, Missing } from './NotFound.jsx';

const cta = { 'HR Outsourcing': 'hr', 'Technology Careers': 'career' };

export function Component() {
  const { slug } = useParams();
  const { item: post, items } = useContentItem('posts', slug);
  if (post === undefined) return <Loading path={`/insights/${slug}`} />;
  if (!post) return <Missing title="We could not find this article" body="It may have been moved or withdrawn." to="/insights" label="See all insights" />;
  const path = `/insights/${post.slug}`;
  const crumbs = [['Home', '/'], ['Insights', '/insights'], [post.title, path]];
  const headings = headingsOf(post.body);
  const more = [...items.filter((p) => p.slug !== slug && p.category === post.category), ...items.filter((p) => p.slug !== slug && p.category !== post.category)].slice(0, 2);
  return (
    <>
      <Seo path={path} type="article" crumbs={crumbs} title={post.metaTitle || post.title} description={post.metaDescription || post.excerpt} schema={[article(post)]} published={post.publishedAt} modified={post.updatedAt} />
      <article>
        <header className="on-dark">
          <div className="wrap pt-28 pb-14 lg:pt-36 lg:pb-20">
            <Breadcrumbs items={crumbs} />
            <h1 className="h-page mt-6 max-w-[22ch]">{post.title}</h1>
            <p className="lead mt-6 max-w-[56ch]">{post.excerpt}</p>
            <p className="muted mt-7">
              By {post.authorName ? <>{post.authorUrl ? <a href={post.authorUrl} rel="author noopener" className="link">{post.authorName}</a> : post.authorName}{post.authorTitle && `, ${post.authorTitle}`}</> : company.name}. Published <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>. {readingMinutes(post.body)} min read.
            </p>
          </div>
        </header>
        <div className="wrap grid gap-12 py-16 lg:grid-cols-[1fr_2.6fr] lg:gap-16 lg:py-24">
          {headings.length > 2 && (
            <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
              <h2 className="text-base">On this page</h2>
              <ul className="mt-3 grid gap-2">{headings.map((h) => <li key={h}><a href={`#${headingId(h)}`} className="muted leading-snug underline-offset-4 hover:underline">{h}</a></li>)}</ul>
            </nav>
          )}
          <Markdown source={post.body} />
        </div>
      </article>
      {more.length > 0 && <section className="bg-mist py-16 lg:py-24"><div className="wrap"><h2 className="h-block">Read next</h2><div className="mt-4 grid gap-x-14 lg:grid-cols-2">{more.map((p) => <ArticleRow key={p.slug} post={p} />)}</div></div></section>}
      <CtaBand kind={cta[post.category] ?? 'hire'} />
    </>
  );
}
