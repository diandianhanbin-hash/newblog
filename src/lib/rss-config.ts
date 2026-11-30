import { site } from './site';

export const rssPagePath = '/rss/';
export const rssFeeds = {
  all: {
    label: '全部 RSS',
    title: site.title + ' · 全部',
    description: '博客文章和「点点寒彬说」播客节目。',
    path: '/rss/all.xml',
  },
  blog: {
    label: '博客 RSS',
    title: site.title + ' · 博客',
    description: '博客文章更新，包含标题、摘要和原文链接。',
    path: '/rss/blog.xml',
  },
  podcast: {
    label: '播客 RSS',
    title: '点点寒彬说 · 播客',
    description: '播客节目、节目说明和音频。',
    path: '/podcast/diandian/feed.xml',
  },
};
