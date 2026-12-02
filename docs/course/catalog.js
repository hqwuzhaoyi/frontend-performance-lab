import { data as groups } from './catalog.data.js'

export { groups }

const byVisual = new Map(groups.flatMap(group => group.lessons.map(lesson => [lesson.visual, lesson])))

export function lessonSteps(visual) {
  const lesson = byVisual.get(visual)
  if (!lesson) throw new Error(`Unknown lesson scene ${visual}`)
  return lesson.steps
}
