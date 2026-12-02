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
<style>
${css}
</style>
</head>
<body>
<div class="app">
  <div id="welcome-slot"></div>
  <div class="nav-bar" id="nav-bar"></div>
  <div class="sub-bar" id="sub-bar"></div>
  <div class="buzzword-banner" id="buzzword-banner"></div>
  <div id="main-content" style="display:flex;flex-direction:column;gap:11px;"></div>
  <div class="meta-footer" id="meta-footer"></div>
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
console.log('Built dev-atlas/standalone.html (' + standalone.length + ' bytes)');
