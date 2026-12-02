export function lessonPath(id) {
  return `/lessons/${id}.html`
}

export function resolveLegacyLesson(hash, groups) {
  if (!hash.startsWith('#/')) return null

  const [group, number, part] = hash.slice(2).split('/')
  const lessons = groups.flatMap(group => group.lessons)
  const isLifecycle = group === 'request-lifecycle'
  const lesson = isLifecycle
    ? lessons.find(lesson => lesson.id === 'lifecycle')
    : lessons.find(lesson => lesson.route === `${group}/${Number(number)}`)
  const step = lesson ? Number.parseInt(isLifecycle ? number : part, 10) : 1

  return lessonPath((lesson ?? lessons[0]).id) + (step > 1 ? `#step-${step}` : '')
}
