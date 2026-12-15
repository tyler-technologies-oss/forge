import { getCollection, type CollectionEntry } from 'astro:content';

export type BlogPost = CollectionEntry<'blog'>;

export const BLOG_TITLE = 'Blog';
export const BLOG_DESCRIPTION = 'News, release announcements, and articles from the Tyler Forge team.';

const WORDS_PER_MINUTE = 200;
const FENCED_CODE = /```[\s\S]*?```/g;
const JSX_TAG = /<\/?[A-Za-z][^>]*>/g;

const dateFormatter = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/** Published, newest first. Drafts are included only in `astro dev`. */
export const getPosts = async (): Promise<BlogPost[]> => {
  const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => getPostDate(b).getTime() - getPostDate(a).getTime());
};

export const getPostDate = ({ id }: BlogPost): Date => {
  const [year, month, day] = id.split('/');
  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
};

export const formatPostDate = (post: BlogPost): string => dateFormatter.format(getPostDate(post));

export const getPostUrl = ({ id }: BlogPost): string => `/blog/${id}/`;

export const getReadingMinutes = ({ body = '' }: BlogPost): number => {
  const words = body.replace(FENCED_CODE, '').replace(JSX_TAG, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
};
