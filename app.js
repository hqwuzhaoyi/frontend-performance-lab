'use strict';
const { esc } = LabUI;
const $ = (id) => document.getElementById(id);
const groups = window.COURSE;
const all = groups.flatMap((group, gi) =>
  group.lessons.map((lesson, li) => ({ ...lesson, gi, li, group })),
);
const scenes = {
  ...understandLessons,
  ...measureLessons,
  ...investigateLessons,
  ...guaranteeLessons,
};
const motion = LabPlayback.stepMotion();
let page = 0;
let sequence = [],
  step = 0;
let activeScene, drawStep, reading;
const directory = Classroom.courseDirectory($('chapters'), groups, destination);
function destination(lesson, n = 0) {
  if (lesson.id === 'lifecycle') return '#/request-lifecycle/' + (n + 1);
  return '#/' + lesson.route + (n ? '/' + (n + 1) : '');
}
function go(i, n = 0) {
  if (i >= 0 && i < all.length) location.hash = destination(all[i], n);
}
function advance(delta) {
  const target = step + delta;
  if (sequence.length && target >= 0 && target < sequence.length)
    go(page, target);
  else if (delta > 0) go(page + 1);
  else if (page > 0) {
    // Mount the preceding lesson to discover its last step, even on a cold deep link.
    render(page - 1, Infinity);
    history.pushState(null, '', destination(all[page], step));
  }
}
function render(i, n) {
  motion.clear();
  const l = all[i];
  const root = $('visual');
  if (!activeScene || page !== i) {
    activeScene?.abort();
    activeScene = new AbortController();
    page = i;
    directory(l);
    root.replaceChildren();
    root.dataset.lesson = l.visual;
    sequence = [];
    scenes[l.visual](root, {
      signal: activeScene.signal,
      animate: motion.animate,
      jump: (n) => go(i, n),
      restart: () => go(0),
      steps(items, draw) {
        sequence = items;
        drawStep = draw;
      },
      reading(notes) {
        Object.assign(reading, notes);
      },
    });
  }
  step = Math.max(0, Math.min(n, sequence.length - 1));
  reading = { take: l.take, goals: [l.take], changes: [] };
  drawStep(step);
  const sceneReplay = root.querySelector('#replay');
  $('replayStep').hidden = Boolean(sceneReplay && !sceneReplay.disabled);
  const items = sequence.map((item) => item[0]);
  const current = step;
  const unit = '步';
  $('crumb').textContent =
    `${l.group.label}　/　第 ${l.li + 1} 课，共 ${l.group.lessons.length} 课`;
  $('heading').textContent = l.title;
  $('subtitle').textContent = l.sub;
  $('meta').innerHTML = `<span>▤　${items.length} 步</span>`;
  $('timelineTitle').textContent = '本课内容';
  $('count').textContent = $('position').textContent =
    `第 ${current + 1} / ${items.length} ${unit}`;
  Classroom.stepTrack($('track'), items, current, (j) => go(i, j));
  Classroom.lessonReader(
    document.querySelector('.rail'),
    l,
    reading,
    sequence[step],
  );
  $('prev').disabled = i === 0 && step === 0;
  $('next').disabled = i === all.length - 1 && step >= sequence.length - 1;
  const nextLesson = all[i + 1];
  let nextLabel = '课程结束';
  if (nextLesson) {
    nextLabel = !l.group.optional && nextLesson.group.optional
      ? '主线结束 · 进入选讲　→'
      : '下一课　→';
  }
  $('next').textContent = step + 1 < sequence.length
    ? '下一步：' + items[step + 1] + '　→'
    : nextLabel;
  $('progressLabel').textContent =
    `课程位置　　　　　　　 ${i + 1} / ${all.length}`;
  $('sidebar').classList.remove('open');
  $('menu').setAttribute('aria-expanded', 'false');
  document.title = l.title + ' · Performance Lab';
  document.querySelector('.reader-body').scrollTop = 0;
  fitStage();
}
function fromHash() {
  const [, group, number, part] = location.hash.split('/');
  const alias = group === 'request-lifecycle';
  const i = alias
    ? all.findIndex((lesson) => lesson.id === 'lifecycle')
    : all.findIndex((lesson) => lesson.route === group + '/' + Number(number));
  if (i < 0) {
    if (location.hash) history.replaceState(null, '', destination(all[0]));
    render(0, 0);
    return;
  }
  render(i, Math.max(0, parseInt(alias ? number : part, 10) - 1 || 0));
}
function search() {
  const term = $('query').value.trim().toLowerCase();
  $('results').innerHTML =
    all
      .flatMap((l) =>
        (l.title + l.detail + l.group.label + l.route).toLowerCase().includes(term)
          ? [
              `<a href="${destination(l)}"><small>${esc(l.group.label)}</small>${esc(l.title)}</a>`,
            ]
          : [],
      )
      .join('') || '<p>没有匹配的课程</p>';
}
$('search').onclick = () => {
  $('query').value = '';
  search();
  $('finder').showModal();
  $('query').focus();
};
$('query').oninput = search;
$('results').onclick = (e) => {
  if (e.target.closest('a')) $('finder').close();
};
$('learn').onclick = () => go(0);
$('replayStep').onclick = () => render(page, step);
$('prev').onclick = () => advance(-1);
$('next').onclick = () => advance(1);
$('menu').onclick = () =>
  $('menu').setAttribute(
    'aria-expanded',
    $('sidebar').classList.toggle('open'),
  );
$('notes').onclick = () => {
  $('speaker').hidden = !$('speaker').hidden;
  $('notes').setAttribute('aria-pressed', String(!$('speaker').hidden));
  if (!$('speaker').hidden) $('speaker').scrollIntoView({ block: 'nearest' });
};
$('theme').onclick = () => document.body.classList.toggle('dark');
$('present').onclick = () =>
  $('present').setAttribute(
    'aria-pressed',
    document.body.classList.toggle('present'),
  );
window.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (!$('finder').open) $('search').click();
    return;
  }
  if (
    document.querySelector('dialog[open]') ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)
  )
    return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    advance(e.key === 'ArrowRight' ? 1 : -1);
  } else if (e.key.toLowerCase() === 'n') $('notes').click();
  else if (e.key.toLowerCase() === 'f') $('present').click();
  else if (e.key === 'Escape' && document.body.classList.contains('present'))
    $('present').click();
  else if (e.key.toLowerCase() === 'r') {
    const sceneReplay = $('visual').querySelector('#replay:not(:disabled)');
    (sceneReplay || $('replayStep')).click();
  }
  else if (e.code === 'Space' && $('pause') && !e.target.closest('button,a')) {
    e.preventDefault();
    $('pause').click();
  }
});
// The diagram receives the space left by the header and lesson timeline.
function fitStage() {
  const viewport = document.querySelector('.stage'),
    scene = $('visual');
  const scale = Math.min(
    1,
    viewport.clientHeight / Math.max(1, scene.offsetHeight),
  );
  scene.style.setProperty('--scene-scale', String(scale));
}
const fitObserver = new ResizeObserver(fitStage);
fitObserver.observe($('visual'));
fitObserver.observe(document.querySelector('.stage'));
$('material').onclick = () => {
  const content = $('extraContent');
  const lesson = all[page],
    question = document.createElement('h3'),
    detail = document.createElement('p');
  question.textContent = lesson.question;
  detail.textContent = lesson.detail;
  content.replaceChildren(
    question,
    detail,
    ...Array.from($('visual').querySelectorAll('.detail,.code'), (el) =>
      el.cloneNode(true),
    ),
  );
  $('extra').showModal();
};
window.addEventListener('hashchange', fromHash);
fromHash();
