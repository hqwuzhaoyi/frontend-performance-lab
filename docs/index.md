<script setup>
import { withBase } from 'vitepress'
import { groups } from './course/catalog.js'
import { lessonPath } from './course/routes.js'
</script>

<main class="course-index">

# Frontend Performance Lab

沿着一个物流订单页，看看浏览器何时呈现内容、用户何时能操作，以及如何在发布前发现性能退化。

<a class="course-start" :href="withBase(lessonPath(groups[0].lessons[0].id))">开始第一课</a>

<nav id="course-directory" aria-label="课程目录">
  <section v-for="group in groups" :key="group.label">
    <h2>{{ group.label }}</h2>
    <ul>
      <li v-for="lesson in group.lessons" :key="lesson.id">
        <a :href="withBase(lessonPath(lesson.id))">{{ lesson.title }}</a>
      </li>
    </ul>
  </section>
</nav>

</main>
