import { AppLink } from '../components/AppLink.jsx';
import { IsoGlyph } from '../components/IsoGlyph.jsx';
import { formatDate, readingMinutes } from '../utils/format.js';

const covers = {
  'IT Recruitment Trends': ['recruit', 'bg-[#0d2547]'], 'HR Outsourcing': ['operations', 'bg-[#dbe8fd]'], 'Talent Acquisition': ['global', 'bg-[#c9eef6]'],
  'Workforce Management': ['consulting', 'bg-[#1e40af]'], 'Technology Careers': ['developer', 'bg-[#e8eef7]'],
};
export function ArticleCover({ category, className = '' }) {
  const [glyph, bg] = covers[category] ?? ['consulting', 'bg-mist'];
  return <div className={`grid place-items-center overflow-hidden rounded-(--radius-panel) ${bg} ${className}`}><IsoGlyph name={glyph} className="w-3/5 max-w-72" /></div>;
}

const Meta = ({ post }) => <p className="muted text-sm">{post.category}, <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>, {readingMinutes(post.body)} min read</p>;

export function FeaturedArticle({ post, as: Heading = 'h3' }) {
  return (
    <article className="group relative">
      <ArticleCover category={post.category} className="aspect-[16/9]" />
      <div className="mt-6"><Meta post={post} /></div>
      <Heading className="h-block mt-2 max-w-[24ch]"><AppLink to={`/insights/${post.slug}`} className="decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline">{post.title}</AppLink></Heading>
      <p className="muted mt-3 max-w-[56ch]">{post.excerpt}</p>
    </article>
  );
}

export function ArticleRow({ post, as: Heading = 'h3' }) {
  return (
    <article className="rule group relative grid grid-cols-[5.5rem_1fr] items-start gap-5 border-b py-6 sm:grid-cols-[8.5rem_1fr]">
      <ArticleCover category={post.category} className="aspect-square sm:aspect-[4/3]" />
      <div>
        <Meta post={post} />
        <Heading className="mt-1.5 text-xl"><AppLink to={`/insights/${post.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{post.title}</AppLink></Heading>
        <p className="muted mt-2 hidden sm:block">{post.excerpt}</p>
      </div>
    </article>
  );
}
