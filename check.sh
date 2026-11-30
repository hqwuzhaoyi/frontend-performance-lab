#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

# Use the same script list and order as the static page.
node <<'JS'
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('index.html', 'utf8');
const context = vm.createContext({ window: {} });
for (const [, file] of html.matchAll(/<script src="\.\/([^"?]+)(?:\?[^"]*)?"/g)) {
  const script = new vm.Script(fs.readFileSync(file, 'utf8'), { filename: file });
  if (!file.startsWith('vendor/') && file !== 'app.js') script.runInContext(context);
}
const count = vm.runInContext(`
  const components = { ...understandLessons, ...measureLessons, ...investigateLessons, ...guaranteeLessons };
  const lessons = window.COURSE.flatMap(group => group.lessons);
  const routes = new Set();
  for (const lesson of lessons) {
    if (typeof components[lesson.visual] !== 'function') throw Error('Missing lesson component: ' + lesson.visual);
    if (!lesson.route || routes.has(lesson.route)) throw Error('Missing or duplicate lesson route: ' + lesson.id);
    routes.add(lesson.route);
  }
  lessons.length;
`, context);
for (const [, file] of html.matchAll(/<link rel="stylesheet" href="\.\/([^"?]+)(?:\?[^"]*)?"/g)) {
  fs.accessSync(file);
}
fs.accessSync('.nojekyll');
fs.accessSync('lessons/order-route.svg');
console.log(`Course assets and ${count} lesson components: OK`);
JS
