import {baseUrl, generateFile} from "./helper.mjs";

const manifest = {
  name: 'Pelagis Corporation',
  short_name: 'Pelagis',
  description:
    'Pelagis, modern teknolojiler ve yapay zeka ile uçtan uca dijital çözümler sunan teknoloji ekosistemi.',
  start_url: '/',
  display: 'standalone',
  background_color: '#0a0a0a',
  theme_color: '#0EB1D4',
  lang: 'tr',
  dir: 'ltr',
  categories: ['technology', 'productivity', 'business'],
  icons: [
    {
      src: `${baseUrl}img/logo-48x48.webp`,
      sizes: '48x48',
      type: 'image/webp',
      purpose: 'any',
    },
    {
      src: `${baseUrl}img/logo-192x192.png`,
      sizes: '192x192',
      type: 'image/png',
      purpose: 'any',
    },
    {
      src: `${baseUrl}img/logo-512x512.png`,
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    },
  ],
};


const filePath = generateFile("manifest.json", JSON.stringify(manifest, null, 2));
console.log('manifest.json created successfully: ', filePath);
