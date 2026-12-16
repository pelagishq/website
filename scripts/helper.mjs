import fs from 'node:fs';
import path from 'node:path';

const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/?$/, '/');

function generateFile(fileName, fileContent) {
  const filePath = path.join(process.cwd(), 'public', fileName);
  fs.writeFileSync(filePath, fileContent, 'utf8');
  return filePath;
}

export {fs, path, baseUrl, generateFile};
