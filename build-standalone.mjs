import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const css = fs.readFileSync(path.join(dir, 'styles.css'), 'utf8');
const dataJs = fs.readFileSync(path.join(dir, 'data/curriculum.js'), 'utf8');
const appJs = fs.readFileSync(path.join(dir, 'app.js'), 'utf8');

const standalone = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Groundwork — Software Foundations for Builders</title>
<meta name="color-scheme" content="dark" />
<meta name="theme-color" content="#05060b" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&family=Unbounded:wght@400;500;600&display=swap" />
<style>
${css}
</style>
</head>
<body>
<div class="app">
  <header class="masthead">
    <div class="top-bar" id="top-bar"></div>
    <nav class="dock-slot" id="dock-slot" aria-label="Sections"></nav>
  </header>
  <div class="buzzword-banner" id="buzzword-banner"></div>
  <main id="main-content"></main>
  <footer class="meta-footer" id="meta-footer"></footer>
  <div id="cmdk-slot"></div>
</div>
<script>
${dataJs}
</script>
<script>
${appJs}
</script>
</body>
</html>
`;

fs.writeFileSync(path.join(dir, 'standalone.html'), standalone, 'utf8');
console.log('Built groundwork/standalone.html (' + standalone.length + ' bytes)');
