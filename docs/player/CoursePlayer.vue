<script>
const preferences = { dark: false, present: false, notes: false, expanded: new Set() };
</script>

<script setup>
import { computed, nextTick, onMounted, onScopeDispose, ref, watch } from 'vue';
import { inBrowser, useRouter, withBase } from 'vitepress';
import { groups } from '../course/catalog.js';
import { lessonPath } from '../course/routes.js';
import { scenes as understand } from '../scenes/understand/index.js';
import { scenes as measure } from '../scenes/measure/index.js';
import { scenes as investigate } from '../scenes/investigate/index.js';
import { scenes as guarantee } from '../scenes/guarantee/index.js';
import { useStepPlayback } from './useStepPlayback.js';

import './styles/style.css';
import './styles/classroom.css';
import './styles/render-scenes.css';
import './styles/measure-motion.css';
import './styles/investigate-motion.css';
import './styles/guarantee-motion.css';

const props = defineProps({ lessonId: { type: String, required: true } });
const router = useRouter();
const lessons = groups.flatMap((group, groupIndex) =>
  group.lessons.map((lesson, index) => ({ ...lesson, group, groupIndex, index })),
);
const scenes = { ...understand, ...measure, ...investigate, ...guarantee };
const folders = ['#d9b878', '#96bc83', '#ad92d3', '#e39871'];
const pageIndex = computed(() => lessons.findIndex(({ id }) => id === props.lessonId));
const lesson = computed(() => lessons[pageIndex.value]);
const scene = computed(() => scenes[lesson.value.visual]);
const steps = computed(() => scene.value.steps);
const stepIndex = ref(0);
const step = computed(() => steps.value[stepIndex.value] ?? steps.value[0]);
const {
  progress, paused, replayKey, motionAvailable, replay, refresh, toggle, seek, updateDuration,
} = useStepPlayback(step);

const expanded = ref(new Set([lesson.value.groupIndex]));
const menuOpen = ref(false);
const notes = ref(false);
const present = ref(false);
const dark = ref(false);
const query = ref('');
const reader = ref(null);
const speaker = ref(null);
const stage = ref(null);
const visual = ref(null);
const finder = ref(null);
const searchInput = ref(null);
const detail = ref(null);
const scale = ref(1);
const reading = ref({});
const material = ref({});
const goals = computed(() => reading.value.goals ?? step.value.goals ?? [lesson.value.take]);
const changes = computed(() => reading.value.changes ?? step.value.changes ?? []);
const take = computed(() => reading.value.take ?? step.value.take);
const results = computed(() => {
  const term = query.value.trim().toLowerCase();
  return lessons.filter((item) => {
    const concepts = scenes[item.visual].steps.flatMap(({ label, title, concept }) => [label, title, concept]);
    return [item.title, item.detail, item.group.label, item.route, ...concepts]
      .some((content) => content?.toLowerCase().includes(term));
  });
});
const nextLabel = computed(() => {
  const followingStep = steps.value[stepIndex.value + 1];
  if (followingStep) return `下一步：${followingStep.label}　→`;
  const followingLesson = lessons[pageIndex.value + 1];
  if (!followingLesson) return '课程结束';
  if (!lesson.value.group.optional && followingLesson.group.optional)
    return '主线结束 · 进入选讲　→';
  return '下一课　→';
});

function destination(item, index = 0) {
  const path = withBase(lessonPath(item.id));
  return index ? `${path}#step-${index + 1}` : path;
}

function readHash() {
  if (!inBrowser || window.location.pathname !== destination(lesson.value)) return;
  const match = /^#step-(\d+)$/.exec(window.location.hash);
  const number = match ? Number(match[1]) : 1;
  stepIndex.value = Math.max(0, Math.min(number - 1, steps.value.length - 1));
}

function go(item, index = 0) {
  menuOpen.value = false;
  if (item.id !== lesson.value.id) {
    void router.go(destination(item, index));
    return;
  }
  if (stepIndex.value === index) return;
  window.history.pushState(window.history.state, '', destination(item, index));
  stepIndex.value = index;
}

const sceneListeners = {
  jump,
  restart: restartCourse,
  reading: (value) => { reading.value = value; },
  material: (value) => { material.value = value; },
  seek,
  replay: refresh,
  duration: updateDuration,
};

function selectLesson(event, item) {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  finder.value?.close();
  go(item);
}

function jump(index) {
  if (Number.isInteger(index) && index >= 0 && index < steps.value.length) go(lesson.value, index);
}

function restartCourse() {
  go(lessons[0]);
}

function advance(direction) {
  const index = stepIndex.value + direction;
  if (index >= 0 && index < steps.value.length) {
    jump(index);
    return;
  }
  const adjacent = lessons[pageIndex.value + direction];
  if (adjacent) go(adjacent, direction < 0 ? scenes[adjacent.visual].steps.length - 1 : 0);
}

function toggleFolder(index) {
  if (expanded.value.has(index)) expanded.value.delete(index);
  else expanded.value.add(index);
}

function toggleNotes() {
  notes.value = !notes.value;
  if (notes.value) nextTick(() => speaker.value?.scrollIntoView({ block: 'nearest' }));
}

function openSearch() {
  if (finder.value.open || detail.value.open) return;
  query.value = '';
  finder.value.showModal();
  searchInput.value.focus();
}

function onKey(event) {
  const key = event.key.toLowerCase();
  if ((event.metaKey || event.ctrlKey) && key === 'k') {
    event.preventDefault();
    openSearch();
    return;
  }
  if (finder.value.open || detail.value.open || event.ctrlKey || event.metaKey || event.altKey ||
      event.target.closest?.('input, textarea, select, [contenteditable]')) return;

  if (key === 'arrowleft' || key === 'arrowright') {
    event.preventDefault();
    advance(key === 'arrowright' ? 1 : -1);
  } else if (key === 'n') toggleNotes();
  else if (key === 'f') present.value = !present.value;
  else if (key === 'escape') {
    menuOpen.value = false;
    present.value = false;
  } else if (key === 'r') replay();
  else if (event.code === 'Space' &&
    (!event.target.closest?.('button,a') || event.target.closest?.('.reader-nav,#track,#replayStep'))) {
    event.preventDefault();
    if (!event.repeat) toggle();
  }
}

function fitStage() {
  if (!stage.value || !visual.value) return;
  scale.value = Math.min(1, stage.value.clientHeight / Math.max(1, visual.value.offsetHeight));
}

watch(() => props.lessonId, () => {
  expanded.value.add(lesson.value.groupIndex);
  reading.value = {};
  material.value = {};
  menuOpen.value = false;
  detail.value?.close();
  finder.value?.close();
  readHash();
});
watch(stepIndex, () => {
  if (reader.value) reader.value.scrollTop = 0;
}, { flush: 'sync' });

let observer;
onMounted(() => {
  dark.value = preferences.dark;
  present.value = preferences.present;
  notes.value = preferences.notes;
  for (const index of preferences.expanded) expanded.value.add(index);
  readHash();
  window.addEventListener('hashchange', readHash);
  window.addEventListener('popstate', readHash);
  window.addEventListener('keydown', onKey);
  observer = new ResizeObserver(fitStage);
  observer.observe(stage.value);
  observer.observe(visual.value);
  fitStage();
});
onScopeDispose(() => {
  if (!inBrowser) return;
  window.removeEventListener('hashchange', readHash);
  window.removeEventListener('popstate', readHash);
  window.removeEventListener('keydown', onKey);
  observer?.disconnect();
  preferences.dark = dark.value;
  preferences.present = present.value;
  preferences.notes = notes.value;
  preferences.expanded = new Set(expanded.value);
});
</script>

<template>
  <div class="course-player vp-raw" :class="{ present, dark }">
    <header class="top">
      <button id="menu" class="mobile iconbtn" type="button" aria-label="课程目录"
        :aria-expanded="menuOpen" aria-controls="sidebar" @click="menuOpen = !menuOpen">☰</button>
      <a class="brand" :href="destination(lessons[0])" @click="selectLesson($event, lessons[0])">
        <svg width="26" height="24" viewBox="0 0 26 24" aria-hidden="true">
          <g stroke="currentColor" stroke-width="2">
            <path d="M13 8v6M5 17v-4h16v4" fill="none" />
            <rect x="8" y="1" width="10" height="7" rx="2" fill="#edcc8c" />
            <rect x="1" y="16" width="9" height="7" rx="2" fill="#b5c9dc" />
            <rect x="16" y="16" width="9" height="7" rx="2" fill="#cec0db" />
          </g>
        </svg>
        Performance <mark>Lab</mark>
      </a>
      <nav class="modes" aria-label="学习工具">
        <button id="learn" type="button" class="selected" @click="restartCourse">◫ 学习</button>
        <button id="notes" type="button" :aria-pressed="notes" @click="toggleNotes">▤ 讲稿</button>
        <button id="present" type="button" :aria-pressed="present" @click="present = !present">⛶ 演示</button>
      </nav>
      <div class="top-actions">
        <button id="search" type="button" aria-label="搜索课程" @click="openSearch">⌕　<span class="search-caption">搜索课程…</span> <kbd>⌘ K</kbd></button>
        <button id="theme" class="iconbtn" type="button" aria-label="切换主题" :aria-pressed="dark" @click="dark = !dark">◐</button>
      </div>
    </header>

    <div class="layout">
      <aside id="sidebar" :class="{ open: menuOpen }">
        <div class="directory">▰　课程 <small>{{ lessons.length }} 课</small></div>
        <nav id="chapters" aria-label="课程目录">
          <section v-for="(group, index) in groups" :key="group.label">
            <button class="folder" type="button" :aria-expanded="expanded.has(index)" @click="toggleFolder(index)">
              <span aria-hidden="true">{{ expanded.has(index) ? '⌄' : '›' }}</span>
              <i :style="{ '--folder': folders[index] ?? '#bbb5a8' }"></i>
              {{ group.label }} <small>{{ group.lessons.length }} 课</small>
            </button>
            <div class="tree" :hidden="!expanded.has(index)">
              <a v-for="item in group.lessons" :key="item.id" :href="destination(item)"
                :aria-current="item.id === lesson.id ? 'page' : undefined"
                @click="selectLesson($event, item)">♧　{{ item.title }}</a>
            </div>
          </section>
        </nav>
        <div id="progressLabel" class="progress-label">课程位置　　　　　　　 {{ pageIndex + 1 }} / {{ lessons.length }}</div>
      </aside>

      <main id="main">
        <article class="lesson-card">
          <header class="lesson-head">
            <div id="crumb">{{ lesson.group.label }}　/　第 {{ lesson.index + 1 }} 课，共 {{ lesson.group.lessons.length }} 课</div>
            <div class="title-row">
              <h1 id="heading">{{ lesson.title }}</h1>
              <span id="meta"><span>▤　{{ steps.length }} 步</span></span>
            </div>
            <p id="subtitle">{{ lesson.sub }}</p>
          </header>

          <div ref="stage" class="stage">
            <div id="visual" ref="visual" :data-lesson="lesson.visual" :class="{ 'motion-paused': paused }" :style="{ '--scene-scale': scale }">
              <component :is="scene.component" :key="lesson.id" :step="stepIndex" :paused="paused"
                :replay-key="replayKey" :progress="progress" v-on="sceneListeners" />
            </div>
          </div>

          <section class="timeline" aria-labelledby="timelineTitle">
            <div class="row-label">
              <b id="timelineTitle">本课内容</b>
              <button id="pauseStep" type="button" :disabled="!motionAvailable" :aria-pressed="paused"
                :title="motionAvailable ? '暂停或继续本步动画（空格）' : '本步无动画'"
                @click="toggle">{{ !motionAvailable ? '本步无动画' : paused ? '▷ 播放' : 'Ⅱ 暂停' }}</button>
              <button id="replayStep" type="button" :disabled="!motionAvailable"
                title="重播本步动画（R）" @click="replay">↻ 重播本步</button>
              <button id="material" type="button" @click="detail.showModal()">实验说明</button>
              <span id="count">第 {{ stepIndex + 1 }} / {{ steps.length }} 步</span>
            </div>
            <div id="track">
              <button v-for="(item, index) in steps" :key="index" type="button"
                :title="item.label" :aria-current="index === stepIndex ? 'step' : undefined"
                :class="{ done: index < stepIndex }" @click="jump(index)">
                <b>{{ index + 1 }}</b><span>{{ item.label }}</span>
              </button>
            </div>
          </section>
        </article>

        <div class="rail">
          <section class="reader">
            <div ref="reader" class="reader-body">
              <div class="row-label"><b id="position">第 {{ stepIndex + 1 }} / {{ steps.length }} 步</b><span class="tag">本步知识点</span></div>
              <h2 id="stepTitle">{{ step.title }}</h2>
              <p id="detail">{{ step.concept }}</p>
              <p id="stepExample">{{ step.example }}</p>
              <div v-if="take" id="stepTip" class="insight"><b>补充</b><p id="take">{{ take }}</p></div>
              <section ref="speaker" id="speaker" :hidden="!notes">
                <b>讲者提示</b><p id="speakerText">{{ lesson.notes }}</p>
              </section>
              <div id="sources">
                <a v-for="[label, url] in lesson.links" :key="url" :href="url" target="_blank" rel="noopener">{{ label }} ↗</a>
              </div>
            </div>
            <footer>
              <div class="reader-nav">
                <button id="prev" type="button" :disabled="pageIndex === 0 && stepIndex === 0" @click="advance(-1)">← 返回</button>
                <button id="next" type="button" :disabled="pageIndex === lessons.length - 1 && stepIndex === steps.length - 1"
                  @click="advance(1)">{{ nextLabel }}</button>
              </div>
              <small>← → 切步　·　空格 暂停　·　R 重播　·　N 讲稿　·　F 演示</small>
            </footer>
          </section>
        </div>
      </main>
    </div>

    <dialog id="extra" ref="detail" aria-labelledby="extraTitle">
      <form method="dialog"><strong id="extraTitle">实验说明</strong><button>关闭</button></form>
      <div id="extraContent">
        <div id="extraOverview"><h3>{{ lesson.question }}</h3><p>{{ lesson.detail }}</p></div>
        <section><b>本课要点</b><ul id="goal"><li v-for="goal in goals" :key="goal">{{ goal }}</li></ul></section>
        <section id="changes" v-if="changes.length"><b>本步变化</b><ul><li v-for="change in changes" :key="change">{{ change }}</li></ul></section>
        <div id="extraScene">
          <p v-if="material.detail || step.detail" class="detail">{{ material.detail ?? step.detail }}</p>
          <pre v-if="material.code || step.code" class="code"><code>{{ material.code ?? step.code }}</code></pre>
        </div>
      </div>
    </dialog>

    <dialog id="finder" ref="finder" aria-label="搜索课程">
      <form method="dialog">
        <input id="query" ref="searchInput" v-model="query" type="search" aria-label="搜索课程" placeholder="搜索课程和概念…" autofocus>
        <button>关闭</button>
      </form>
      <nav id="results" aria-label="搜索结果">
        <a v-for="item in results" :key="item.id" :href="destination(item)" @click="selectLesson($event, item)">
          <small>{{ item.group.label }}</small>{{ item.title }}
        </a>
        <p v-if="!results.length">没有匹配的课程</p>
      </nav>
    </dialog>
  </div>
</template>
