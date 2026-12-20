import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
import { PROGRAMS, getActiveAnnouncements } from '../src/data';
import { parsePost } from '../src/lib/frontmatter';

const scriptDir = fileURLToPath(new URL('.', import.meta.url));
const distDir = resolve(scriptDir, '../dist');
const port = 4317;

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

async function main() {
  const templatePath = join(distDir, 'index.html');
  const template = await readFile(templatePath, 'utf8');

  const blogDir = resolve(scriptDir, '../src/content/blog');
  const blogSlugs: string[] = [];
  try {
    const files = await readdir(blogDir);
    for (const file of files) {
      if (!file.endsWith('.md')) continue;
      const raw = await readFile(join(blogDir, file), 'utf8');
      const post = parsePost(file.replace(/\.md$/, ''), raw);
      if (post.published) blogSlugs.push(post.slug);
    }
  } catch {
    // sin publicaciones de blog
  }

  const routes = [
    '/',
    '/admin',
    ...PROGRAMS.map((program) => program.route),
    '/anuncios',
    ...getActiveAnnouncements().map((announcement) => `/anuncios/${announcement.slug}`),
    '/blog',
    ...blogSlugs.map((slug) => `/blog/${slug}`),
  ];

  const server = createServer(async (req, res) => {
    try {
      const urlPath = decodeURIComponent((req.url ?? '/').split('?')[0]).replace(/^\/+/, '');
      const filePath = join(distDir, urlPath);
      if (urlPath && existsSync(filePath) && extname(filePath)) {
        const body = await readFile(filePath);
        res.writeHead(200, { 'Content-Type': MIME[extname(filePath).toLowerCase()] ?? 'application/octet-stream' });
        res.end(body);
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(template);
    } catch {
      res.writeHead(500);
      res.end('error');
    }
  });

  await new Promise<void>((ready) => server.listen(port, ready));

  const chromePaths = [
    process.env.PUPPETEER_EXECUTABLE_PATH,
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];
  const executablePath = chromePaths.find((candidate): candidate is string => !!candidate && existsSync(candidate));

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox'],
    ...(executablePath ? { executablePath } : {}),
  });
  const page = await browser.newPage();

  for (const route of routes) {
    const url = `http://127.0.0.1:${port}${route}`;
    await page.goto(url, { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction(() => (document.querySelector('#root')?.children.length ?? 0) > 0, {
      timeout: 30000,
    });
    await new Promise((wait) => setTimeout(wait, 400));
    const html = await page.content();
    const outDir = route === '/' ? distDir : join(distDir, route);
    await mkdir(outDir, { recursive: true });
    await writeFile(join(outDir, 'index.html'), html);
    console.log(`prerendered ${route}`);
  }

  await browser.close();
  server.close();

  await writeFile(join(distDir, '404.html'), template);
  console.log('prerender complete');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
