import Image from 'next/image';
import Link from 'next/link';
import { useCopy } from '@/components/providers/HomepageProvider';
import { mediaUrl, type BlogPost } from '@/lib/api';
import type { HomeSection } from '@/lib/homepage';
import { Action } from './Action';
import styles from './HomePosts.module.css';

export function HomePosts({ section }: { section: HomeSection }) {
  const t = useCopy();
  const posts = ((section.records || []) as BlogPost[]).slice(0, 4);
  return <section id={section.key} className="p-section-tint">
    <div className={styles.wrap}>
      <header>
        <div><small>{t('posts.eyebrow')}</small><h2>{section.title}</h2></div>
        <Action action={section.cta} secondary className={styles.all} />
      </header>
      {!posts.length && <p className="p-empty">{t('content.empty')}</p>}
      <div className={styles.cards}>
        {posts.map((post, index) => {
          const cover = mediaUrl(post.cover_image);
          return <Link key={post.id} href={`/blog/${post.slug}`} className={styles.card}
            style={index === 0 ? { gridRow: `span ${Math.max(1, posts.length - 1)}` } : undefined}>
            {cover && <div className={styles.cover}>
              <Image src={cover} alt="" fill sizes={index ? '(max-width:740px) 30vw, 180px' : '(max-width:740px) 90vw, 50vw'} />
            </div>}
            <article>
              <small>{post.category_data?.name || t('posts.category')}</small>
              <h3>{post.title}</h3>
              <footer>
                {post.reading_time > 0 && <span>{post.reading_time} мин</span>}
                <b>Читать <span aria-hidden="true">→</span></b>
              </footer>
            </article>
          </Link>;
        })}
      </div>
    </div>
  </section>;
}
