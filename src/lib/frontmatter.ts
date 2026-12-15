export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  author: string;
  tags: string[];
  cover?: string;
  published: boolean;
  content: string;
}

const stripQuotes = (value: string): string => {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
};

export function parsePost(slug: string, raw: string): BlogPost {
  const normalized = raw.replace(/^\uFEFF/, '');
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(normalized);

  const data: Record<string, string> = {};
  let content = normalized;
  if (match) {
    content = match[2];
    for (const line of match[1].split(/\r?\n/)) {
      const separator = line.indexOf(':');
      if (separator === -1) continue;
      const key = line.slice(0, separator).trim();
      if (!key) continue;
      data[key] = stripQuotes(line.slice(separator + 1).trim());
    }
  }

  const tags = (data.tags ?? '')
    .replace(/^\[|\]$/g, '')
    .split(',')
    .map((tag) => stripQuotes(tag.trim()))
    .filter(Boolean);

  return {
    slug,
    title: data.title ?? slug,
    excerpt: data.excerpt ?? '',
    date: data.date ?? '',
    author: data.author ?? 'AP Education',
    tags,
    cover: data.cover || undefined,
    published: data.published !== 'false',
    content: content.trim(),
  };
}
