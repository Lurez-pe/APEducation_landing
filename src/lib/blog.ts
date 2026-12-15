import { parsePost, type BlogPost } from './frontmatter';

const modules = import.meta.glob('../content/blog/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const toSlug = (path: string): string => {
  const file = path.split('/').pop() ?? path;
  return file.replace(/\.md$/, '');
};

const posts: BlogPost[] = Object.entries(modules)
  .map(([path, raw]) => parsePost(toSlug(path), raw))
  .filter((post) => post.published)
  .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

export const getAllPosts = (): BlogPost[] => posts;

export const getPostBySlug = (slug: string): BlogPost | undefined =>
  posts.find((post) => post.slug === slug);

export type { BlogPost };
