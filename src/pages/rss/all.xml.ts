import type { APIRoute } from 'astro';
import { mergeRss } from '../../lib/merge-rss.mjs';
import { blogRss, podcastRss, rssResponse } from '../../lib/rss';
import { rssFeeds } from '../../lib/rss-config';

export const GET: APIRoute = async ({ site }) => {
  const podcastUrl = new URL(rssFeeds.podcast.path, site);
  const [blog, podcast] = await Promise.all([
    blogRss(site!),
    podcastRss(podcastUrl),
  ]);
  const feed = rssFeeds.all;
  const xml = mergeRss(blog, podcast, {
    title: feed.title,
    description: feed.description,
    url: new URL(feed.path, site).href,
    podcastUrl: podcastUrl.href,
  });
  return rssResponse(xml);
};
