#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

npm run build

node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { outline } from './docs/course/outline.js'
import { lessonPath, resolveLegacyLesson } from './docs/course/routes.js'

const dist = 'docs/.vitepress/dist'
const index = readFileSync(`${dist}/index.html`, 'utf8')
const ids = outline.flatMap(group => group.lessons)
const expectedLessonCount = 18
const expectedStepCount = 68
const base = (process.env.PAGES_BASE ?? '').replace(/^\/+|\/+$/g, '')
let stepCount = 0

assert.ok(existsSync(`${dist}/.nojekyll`))
assert.equal(ids.length, expectedLessonCount)
const directory = index.match(/<nav id="course-directory"[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? ''
const hrefs = Array.from(directory.matchAll(/<a href="([^"]+)"/g), match => match[1])
assert.deepEqual(hrefs, ids.map(id => (base ? '/' + base : '') + lessonPath(id)))

for (const id of ids) {
  const page = readFileSync(dist + lessonPath(id), 'utf8')
  assert.match(page, /class="lesson-reading".*id="讲稿"/s, `${id}: missing static article`)
  assert.match(page, /id="visual" data-lesson="[^"]+"[^>]*>(?:<!--.*?-->)*<(?:div|svg|section|ol)\b/s, `${id}: missing rendered scene`)
  assert.match(page, /id="pauseStep"/, `${id}: missing animation controls`)
  assert.match(page, /id="replayStep"/, `${id}: missing animation controls`)

  const timeline = page.match(/<div id="track">([\s\S]*?)<\/div>/)?.[1] ?? ''
  const titles = Array.from(timeline.matchAll(/<button\b[^>]* title="([^"]+)"[^>]*><b>(\d+)<\/b><span>([^<]+)<\/span><\/button>/g))
  assert.ok(titles.length > 0, `${id}: missing step titles`)
  assert.equal(titles.length, [...timeline.matchAll(/<button\b/g)].length, `${id}: some steps have no title`)
  assert.deepEqual(titles.map(match => Number(match[2])), titles.map((_, index) => index + 1), `${id}: invalid step order`)
  const reading = page.match(/<h2 id="分步讲解"[^>]*>[\s\S]*?<\/h2>([\s\S]*?)<h2\b/)?.[1] ?? ''
  const sections = [...reading.matchAll(/<h3\b[^>]*>([^<]+)<a [^>]*>[\s\S]*?<\/h3>([\s\S]*?)(?=<h3\b|$)/g)]
  assert.deepEqual(sections.map(match => match[1].trim()), titles.map(match => match[3]), `${id}: static step labels differ from the timeline`)
  for (const [, label, explanation] of sections) {
    assert.match(explanation, /<h4\b[^>]*>[^<]+<a [^>]*>[\s\S]*?<\/h4><p>\s*\S[\s\S]*?<\/p>\s*<blockquote>\s*<p>\s*\S[\s\S]*?<\/p>\s*<\/blockquote>/, `${id}: missing static heading, explanation or example for ${label.trim()}`)
  }
  stepCount += titles.length
}
assert.equal(stepCount, expectedStepCount)

const groups = [{ lessons: [
  { id: 'opening', route: 'understand/1' },
  { id: 'lifecycle', route: 'understand/2' }
]}]
assert.equal(resolveLegacyLesson('#/understand/1', groups), lessonPath('opening'))
assert.equal(resolveLegacyLesson('#/understand/2/3', groups), lessonPath('lifecycle') + '#step-3')
assert.equal(resolveLegacyLesson('#/request-lifecycle/3', groups), lessonPath('lifecycle') + '#step-3')
assert.equal(resolveLegacyLesson('#step-2', groups), null)
console.log(`已验证 ${ids.length} 节静态课页、${stepCount} 个演示步骤、目录链接、旧地址映射和 .nojekyll。`)
JS
