import { createContentLoader } from 'vitepress'
import { outline } from './outline.js'
import { lessonPath } from './routes.js'

function readSteps(section, path) {
  const [beforeSteps, ...entries] = (section ?? '').split(/^### /m)
  if (beforeSteps.trim() || !entries.length) {
    throw new Error(`${path}: add steps under 分步讲解 using ### headings`)
  }

  return entries.map((entry, index) => {
    const [label, title, concept, example, ...extra] = entry.trim().split(/\r?\n(?:[\t ]*\r?\n)+/)
    const titleText = title?.match(/^#### (.+)$/)?.[1]
    const exampleLines = example?.split(/\r?\n/)
    const exampleText = exampleLines?.every(line => line.startsWith('> '))
      ? exampleLines.map(line => line.slice(2)).join(' ')
      : ''
    if (!label || !titleText || !concept || !exampleText.trim() || extra.length) {
      throw new Error(`${path}: step ${index + 1} requires ### label, #### title, explanation and quoted example`)
    }
    return { label, title: titleText, concept, example: exampleText }
  })
}

function readLesson({ src, frontmatter, url }) {
  const path = 'docs' + url.replace(/\.html$/, '.md')
  const { lessonId: id, route, visual, label } = frontmatter
  if (lessonPath(id) !== url || ![route, visual, label].every(value => typeof value === 'string' && value)) {
    throw new Error(`${path}: verify lessonId, route, visual and label in frontmatter`)
  }

  const markdown = src.replace(/^---[\t ]*\r?\n[\s\S]*?^---[\t ]*$/m, '').trim()
  const [introduction, ...sections] = markdown.split(/^## /m)
  const [heading, ...subtitle] = introduction.trim().split(/\r?\n/)
  const title = heading.startsWith('# ') ? heading.slice(2).trim() : ''
  const sub = subtitle.join('\n').trim()

  const body = Object.fromEntries(sections.map(section => {
    const [heading, ...paragraphs] = section.split(/\r?\n/)
    return [heading.trim(), paragraphs.join('\n').trim()]
  }))
  const question = body['核心问题']
  const detail = body['课程正文']
  const take = body['要点']
  const notes = body['讲稿']
  if (![title, sub, question, detail, take, notes].every(Boolean)) {
    throw new Error(`${path}: add the title, introduction and the 核心问题、课程正文、要点、讲稿 sections`)
  }

  const steps = readSteps(body['分步讲解'], path)
  const lesson = { id, route, title, sub, visual, label, question, detail, take, notes, steps }
  if (body['参考资料']) {
    lesson.links = body['参考资料'].split(/\r?\n/).filter(line => line.trim()).map(line => {
      const match = line.trim().match(/^- \[([^\]]+)\]\((.+)\)$/)
      if (!match) throw new Error(`${path}: format each 参考资料 entry as a Markdown list link`)
      return [match[1], match[2]]
    })
  }
  return lesson
}

export default createContentLoader('lessons/*.md', {
  includeSrc: true,
  transform(pages) {
    const lessons = pages.map(readLesson)
    const byId = new Map(lessons.map(lesson => [lesson.id, lesson]))
    const ids = outline.flatMap(group => group.lessons)
    if (new Set(ids).size !== ids.length) throw new Error('Duplicate lesson in docs/course/outline.js')

    const groups = outline.map(({ lessons: ids, ...group }) => ({
      ...group,
      lessons: ids.map(id => {
        if (!byId.has(id)) throw new Error(`Missing Markdown lesson docs/lessons/${id}.md`)
        const lesson = byId.get(id)
        byId.delete(id)
        return lesson
      })
    }))

    if (byId.size) throw new Error(`Add lessons to docs/course/outline.js: ${[...byId.keys()].join(', ')}`)
    const routes = new Set()
    const visuals = new Set()
    for (const { id, route, visual } of lessons) {
      if (routes.has(route)) throw new Error(`docs/lessons/${id}.md: duplicate legacy route ${route}`)
      if (visuals.has(visual)) throw new Error(`docs/lessons/${id}.md: duplicate scene id ${visual}`)
      routes.add(route)
      visuals.add(visual)
    }
    return groups
  }
})
