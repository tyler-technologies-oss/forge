import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { BLOG_DESCRIPTION, getPostDate, getPostUrl, getPosts } from '../../data/blog';

export const GET: APIRoute = async ({ site }) => {
  const posts = await getPosts();

  return rss({
    title: 'Forge Design System Blog',
    description: BLOG_DESCRIPTION,
    site: site ?? '',
    items: posts.map(post => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: getPostDate(post),
      link: getPostUrl(post)
    })),
    customData: '<language>en-us</language>'
  });
};
