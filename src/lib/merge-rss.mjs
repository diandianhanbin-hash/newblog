import { DOMParser, XMLSerializer } from '@xmldom/xmldom';

const atom = 'http://www.w3.org/2005/Atom';
const xmlns = 'http://www.w3.org/2000/xmlns/';

function parseFeed(xml, label) {
  const document = new DOMParser({
    onError: (level, message) => {
      if (level !== 'warning') throw new Error(`${label} RSS XML 无效：${message}`);
    },
  }).parseFromString(xml, 'application/xml');
  const channel = document.documentElement?.getElementsByTagName('channel')[0];
  if (document.doctype || document.documentElement?.nodeName !== 'rss' || !channel) {
    throw new Error(`${label}缺少有效的 RSS 频道`);
  }
  return { document, channel };
}

const elements = (node, name) => Array.from(node.childNodes)
  .filter((child) => child.nodeType === 1 && child.nodeName === name);
const text = (node, name) => elements(node, name)[0]?.textContent?.trim() ?? '';

export function mergeRss(blogXml, podcastXml, options) {
  const { document, channel } = parseFeed(blogXml, '博客');
  const podcast = parseFeed(podcastXml, '播客');
  const self = Array.from(podcast.channel.getElementsByTagNameNS(atom, 'link'))
    .find((link) => link.getAttribute('rel') === 'self');
  const episodes = elements(podcast.channel, 'item');
  if (self?.getAttribute('href') !== options.podcastUrl || episodes.length === 0) {
    throw new Error('播客 RSS 地址不匹配或缺少节目');
  }

  for (const attr of Array.from(podcast.document.documentElement.attributes)) {
    if (attr.namespaceURI === xmlns && !document.documentElement.hasAttribute(attr.name)) {
      document.documentElement.setAttributeNS(xmlns, attr.name, attr.value);
    }
  }

  elements(channel, 'title')[0].textContent = options.title;
  elements(channel, 'description')[0].textContent = options.description;
  const selfLink = Array.from(channel.getElementsByTagNameNS(atom, 'link'))
    .find((link) => link.getAttribute('rel') === 'self');
  if (!selfLink) throw new Error('博客 RSS 缺少自引用地址');
  selfLink.setAttribute('href', options.url);

  for (const episode of episodes) {
    const enclosure = elements(episode, 'enclosure')[0];
    if (!enclosure?.getAttribute('url')?.startsWith('https://') ||
        !enclosure.getAttribute('type')?.startsWith('audio/') ||
        !/^[1-9]\d*$/.test(enclosure.getAttribute('length') ?? '')) {
      throw new Error(`播客节目缺少有效音频：${text(episode, 'title')}`);
    }
  }

  const guids = new Set();
  const items = [...elements(channel, 'item'), ...episodes.map((item) => document.importNode(item, true))]
    .map((item) => {
      const guid = text(item, 'guid');
      const date = Date.parse(text(item, 'pubDate'));
      if (!guid || guids.has(guid) || !Number.isFinite(date)) {
        throw new Error(`RSS 条目的 GUID 或日期无效：${text(item, 'title')}`);
      }
      guids.add(guid);
      return { item, date };
    })
    .sort((a, b) => b.date - a.date);

  for (const { item } of items) channel.appendChild(item);
  return new XMLSerializer().serializeToString(document);
}
