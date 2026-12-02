<script setup>
import { onMounted, onUnmounted, watch } from 'vue'
import { useData, withBase } from 'vitepress'
import CoursePlayer from '../../player/CoursePlayer.vue'
import { groups } from '../../course/catalog.js'
import { lessonPath, resolveLegacyLesson } from '../../course/routes.js'
import './reading.css'

const { frontmatter, page } = useData()

function redirectCourseEntry() {
  const { hash, origin, pathname, search } = window.location
  const home = withBase('/')
  if (pathname !== home && pathname !== home + 'index.html') return

  const legacyPath = resolveLegacyLesson(hash, groups)
  if (!legacyPath && hash) {
    let anchor = hash.slice(1)
    try {
      anchor = decodeURIComponent(anchor)
    } catch {
      // An invalid percent escape cannot name a generated directory anchor.
    }
    if (document.getElementById(anchor)) return
  }

  const destination = new URL(withBase(legacyPath ?? lessonPath(groups[0].lessons[0].id)), origin)
  destination.search = search
  window.location.replace(destination.href)
}

onMounted(() => {
  redirectCourseEntry()
  window.addEventListener('hashchange', redirectCourseEntry)
})

watch(() => page.value.relativePath, redirectCourseEntry, { flush: 'post' })
onUnmounted(() => window.removeEventListener('hashchange', redirectCourseEntry))
</script>

<template>
  <main v-if="page.isNotFound" class="course-index">
    <h1>找不到该课程页面</h1>
    <p><a :href="withBase('/#course-directory')">返回课程目录</a></p>
  </main>
  <template v-else-if="frontmatter.lessonId">
    <CoursePlayer :lesson-id="frontmatter.lessonId" />
    <article class="lesson-reading">
      <Content />
    </article>
  </template>
  <Content v-else />
</template>
