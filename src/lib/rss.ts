import { readFile } from 'node:fs/promises';
import { getRssString } from '@astrojs/rss';
import { getPosts, postExcerpt, postUrl } from './posts';
import { rssFeeds } from './rss-config';

export async function blogRss(site: URL) {
  const posts = (await getPosts()).filter((post) => !post.data.categories.includes('播客'));
  const feed = rssFeeds.blog;
  return getRssString({
    title: feed.title,
    description: feed.description,
    site,
    trailingSlash: false,
    xmlns: { atom: 'http://www.w3.org/2005/Atom' },
    customData: `<language>zh-CN</language><atom:link href="${new URL(feed.path, site)}" rel="self" type="application/rss+xml"/>`,
    items: posts.map((post) => ({
      title: post.data.title,
      link: postUrl(post),
      pubDate: new Date(post.data.publishedAt),
      description: postExcerpt(post),
      categories: post.data.categories,
    })),
  });
}

export async function podcastRss(url: URL) {
  const staged = process.env.PODCAST_RSS_FILE;
  if (staged) return readFile(staged, 'utf8');
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`读取播客 RSS 失败：HTTP ${response.status}`);
  return response.text();
}

export function rssResponse(xml: string) {
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
