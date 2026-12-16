import {baseUrl, generateFile} from "./helper.mjs";

const robotsTxt = `User-agent: *
Content-Signal: ai-train=no, search=yes, ai-input=no
Allow: /

Host: ${baseUrl}
Sitemap: ${baseUrl}sitemap.xml
llms.txt: ${baseUrl}llms.txt
llms-full.txt: ${baseUrl}llms-full.txt`;

const filePath = generateFile("robots.txt", robotsTxt);
console.log('robots.txt created successfully: ', filePath);
