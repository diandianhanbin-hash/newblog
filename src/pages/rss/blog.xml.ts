import type { APIRoute } from 'astro';
import { blogRss, rssResponse } from '../../lib/rss';

export const GET: APIRoute = async ({ site }) => rssResponse(await blogRss(site!));
