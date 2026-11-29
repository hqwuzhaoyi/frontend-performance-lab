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
const lastSteps = new Map();
let page = 0;
let sequence = [],
  step = 0;
let activeScene, drawStep, reading;
const directory = Classroom.courseDirectory($('chapters'), groups, (lesson) =>
  destination(all.findIndex((l) => l.id === lesson.id)),
);
function destination(i, n = 0) {
  if (all[i].id === 'lifecycle') return '#/request-lifecycle/' + (n + 1);
  return `#/${all[i].group.id}/${all[i].li + 1}` + (n ? '/' + (n + 1) : '');
}
function go(i, n = 0) {
  if (i >= 0 && i < all.length) location.hash = destination(i, n);
}
function advance(delta) {
  const target = step + delta;
  if (sequence.length && target >= 0 && target < sequence.length)
    go(page, target);
  else if (delta > 0) go(page + 1);
  else if (page > 0) {
    go(page - 1, lastSteps.get(page - 1) ?? 0);
  }
}
function render(i, n) {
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
  lastSteps.set(i, sequence.length - 1);
  drawStep(step);
  const items = sequence.map((item) => item[0]);
  const current = step;
  const unit = '步';
  $('crumb').textContent =
    `0${l.gi + 1}. ${l.group.cn}　/　第 ${l.li + 1} 课，共 ${l.group.lessons.length} 课`;
  $('heading').textContent = l.title;
  $('subtitle').textContent = l.sub;
  $('meta').innerHTML =
    `<span>◷　${esc(l.notes.match(/^[\D]*?(\d+)\s*min/)?.[1] || '3')} 分钟</span><span>▤　${sequence.length ? items.length + ' 步' : l.group.name}</span>`;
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
  $('next').textContent =
    step + 1 < sequence.length
      ? '下一步：' + items[step + 1] + '　→'
      : i < all.length - 1
        ? '下一课　→'
        : '课程结束';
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
  if (group === 'request-lifecycle')
    render(
      all.findIndex((l) => l.id === 'lifecycle'),
      Math.max(0, parseInt(number, 10) - 1 || 0),
    );
  else
    render(
      Math.max(
        0,
        all.findIndex(
          (l) => l.group.id === group && l.li === Number(number) - 1,
        ),
      ),
      Math.max(0, parseInt(part, 10) - 1 || 0),
    );
}
function search() {
  const term = $('query').value.trim().toLowerCase();
  $('results').innerHTML =
    all
      .flatMap((l, i) =>
        (l.title + l.detail + l.group.name).toLowerCase().includes(term)
          ? [
              `<a href="${destination(i)}"><small>${l.group.cn}</small>${esc(l.title)}</a>`,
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
  else if (e.key.toLowerCase() === 'r') $('replay')?.click();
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
