'use strict';
const Classroom = (() => {
  const { esc } = LabUI;
  function courseDirectory(root, groups, hrefFor) {
    const expanded = new Set();
    function draw(active) {
      root.innerHTML = groups
        .map((g, gi) => {
          const open = expanded.has(gi);
          const links = g.lessons
            .map((lesson) => {
              return `<a href="${hrefFor(lesson)}" ${lesson.id === active.id ? 'aria-current="page"' : ''}>♧　${esc(lesson.title)}</a>`;
            })
            .join('');
          return `<section><button class="folder" aria-expanded="${open}" data-group="${gi}"><span>${open ? '⌄' : '›'}</span><i style="--folder:${['#d9b878', '#96bc83', '#ad92d3', '#e39871'][gi] || '#bbb5a8'}"></i>${esc(g.label)}<small>${g.lessons.length} 课</small></button><div class="tree" ${open ? '' : 'hidden'}>${links}</div></section>`;
        })
        .join('');
      root.querySelectorAll('button').forEach(
        (b) =>
          (b.onclick = () => {
            const gi = Number(b.dataset.group);
            if (expanded.has(gi)) expanded.delete(gi);
            else expanded.add(gi);
            draw(active);
          }),
      );
    }
    return (active) => {
      expanded.add(active.gi);
      draw(active);
    };
  }
  function stepTrack(root, items, current, select) {
    root.innerHTML = items
      .map(
        (name, j) =>
          `<button title="${esc(name)}" ${current === j ? 'aria-current="step"' : ''} class="${j < current ? 'done' : ''}"><b>${j + 1}</b><span>${esc(name)}</span></button>`,
      )
      .join('');
    [...root.children].forEach((b, j) => (b.onclick = () => select(j)));
  }
  function lessonReader(root, l, reading, currentStep) {
    const $ = (id) => root.querySelector('#' + id);
    $('stepTitle').textContent = currentStep?.[0] ?? l.question;
    $('detail').textContent = currentStep?.[1] ?? l.detail;
    $('take').textContent = reading.take;
    $('goal').innerHTML = reading.goals
      .map((text) => `<li>${esc(text)}</li>`)
      .join('');
    $('changes').hidden = !reading.changes.length;
    $('changes').querySelector('ul').innerHTML = reading.changes
      .map((text) => `<li>${esc(text)}</li>`)
      .join('');
    $('speakerText').textContent = l.notes;
    $('sources').innerHTML = (l.links || [])
      .map(
        ([label, url]) =>
          `<a href="${url}" target="_blank" rel="noopener">${esc(label)} ↗</a>`,
      )
      .join('');
  }
  return { courseDirectory, stepTrack, lessonReader };
})();
