// Copy graphify's interactive graph into public/ so it is served at /graph (ADR-0003).
import { readFileSync, writeFileSync } from 'node:fs';

const html = readFileSync('graphify-out/graph.html', 'utf8')
  .replace(/<title>.*?<\/title>/, '<title>Code graph · Giannis Vasilopoulos</title>')
  .replace(
    /<meta charset[^>]*>/i,
    '$&\n<meta name="viewport" content="width=device-width, initial-scale=1">',
  );
writeFileSync('public/graph.html', html);
