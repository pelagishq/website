import { NextResponse } from 'next/server';
import { baseUrl, products } from '@/lib/utils';

export async function GET() {
  const robotsTxt = `---
title: "Pelagis (pelagishq.com)"
url: "https://pelagishq.com/"
generated_at: "20-12-2026"
type: site_index
---

# Pelagis Corporation - Beyond Limits | Technology Ecosytem

> Pelagis is a technology ecosystem building modern solutions with AI, Web3 and cutting-edge technologies.

## Projects
${products.map((product) => `- [${product.name}](${baseUrl}en/projects/${product.id}): ${product.description}`).join('\n')}

## Company
- [Overview](${baseUrl}en/about/overview): Learn about Pelagis Corporation, our mission and roadmap
- [Team](${baseUrl}en/about/team): Meet the team
- [Projects](${baseUrl}en/projects): Browse all projects
- [Open Source](${baseUrl}en/projects/open-source-projects): Our open source repositories on GitHub

## Policy
- Content-Signal: ai-train=no, search=yes, ai-input=no
`;

  return new NextResponse(robotsTxt, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
