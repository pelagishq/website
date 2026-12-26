import { NextResponse } from 'next/server';
import { baseUrl, getLocalizedUrl, products, teams } from '@/lib/utils';
import { i18n } from '@/i18n/i18n';

type PageDef = {
  path: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
  image?: { loc: string; title: string };
};

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function joinUrl(base: string, pathname: string): string {
  return new URL(pathname.replace(/^\/+/, '/'), base.endsWith('/') ? base : `${base}/`).toString();
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ locale: string }> }
) {
  const { locale } = await context.params;
  if (!i18n.locales.includes(locale as (typeof i18n.locales)[number])) {
    return new NextResponse('Not Found', { status: 404 });
  }

  const lastmod = new Date().toISOString();
  const defaultLocale = i18n.locales.includes('en' as never) ? 'en' : i18n.locales[0];

  const projectUrls: PageDef[] = products.map((p) => ({
    path: `/projects/${p.id}`,
    changefreq: 'weekly',
    priority: '0.8',
  }));

  const teamsUrl: PageDef[] = teams.map((t) => ({
    path: `/about/team/@${t.handle}`,
    changefreq: 'monthly',
    priority: '0.7',
  }));

  const urls: PageDef[] = [
    {
      path: '/',
      changefreq: 'daily',
      priority: '1.0',
      image: {
        loc: joinUrl(baseUrl, '/img/logo.webp'),
        title: 'Pelagis Corporation Logo',
      },
    },
    { path: '/projects', changefreq: 'weekly', priority: '0.9' },
    { path: '/projects/open-source-projects', changefreq: 'weekly', priority: '0.8' },
    ...projectUrls,
    { path: '/about', changefreq: 'monthly', priority: '0.8' },
    { path: '/about/overview', changefreq: 'monthly', priority: '0.7' },
    { path: '/about/team', changefreq: 'monthly', priority: '0.7' },
    ...teamsUrl,
  ];

  const urlEntries = urls
    .map((u) => {
      const loc = getLocalizedUrl(locale, u.path);
      const alternates = i18n.locales
        .map(
          (lang) =>
            `    <xhtml:link rel="alternate" hreflang="${lang}" href="${escapeXml(getLocalizedUrl(lang, u.path))}"/>`
        )
        .join('\n');
      const xDefault = `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(getLocalizedUrl(defaultLocale, u.path))}"/>`;
      const imageBlock = u.image
        ? `\n    <image:image>\n      <image:loc>${escapeXml(u.image.loc)}</image:loc>\n      <image:title>${escapeXml(u.image.title)}</image:title>\n    </image:image>`
        : '';

      return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${imageBlock}
${alternates}
${xDefault}
  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlEntries}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}