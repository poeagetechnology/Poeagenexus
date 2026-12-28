import { AppLink } from '../../components/AppLink.jsx';
import { useContent } from '../../hooks/useContent.js';
import { ArticleRow, FeaturedArticle } from '../ArticleList.jsx';

export function Insights() {
  const { items } = useContent('posts');
  if (!items.length) return null;
  const [first, ...others] = items;
  return (
    <section className="section bg-mist">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="h-section max-w-[18ch]">Practical reading on hiring, HR and careers</h2>
          <AppLink to="/insights" className="link font-medium">All insights</AppLink>
        </div>
        <div className="mt-8 grid gap-8 lg:mt-12 lg:gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <FeaturedArticle post={first} />
          <div className="rule border-t">{others.slice(0, 3).map((p) => <ArticleRow key={p.slug} post={p} />)}</div>
        </div>
      </div>
    </section>
  );
}
