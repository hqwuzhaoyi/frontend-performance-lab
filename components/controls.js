'use strict';
const LabUI = (() => {
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        })[c],
    );
  const fmt = (v) => Math.round(v).toLocaleString('en-US') + ' ms';
  const sec = (v) => (v / 1000).toFixed(2) + ' s';
  const stat = (label, value, cls = '') =>
    `<div class="stat ${cls}"><span>${label}</span><b>${value}</b></div>`;
  const stats = (...args) =>
    `<div class="stats">${args.map((x) => stat(...x)).join('')}</div>`;
  const badge = (txt, good) =>
    `<span class="signal ${good ? 'good' : 'bad'}">${esc(txt)}</span>`;
  const actions = (arr) =>
    `<div class="actions">${arr.map(([id, name]) => `<button type="button" class="action" id="${id}">${name}</button>`).join('')}</div>`;
  const code = (s) => `<pre class="code"><code>${esc(s)}</code></pre>`;
  const legend = (items) =>
    `<div class="legend">${items.map(([n, c]) => `<span><i class="swatch" style="background:${c}"></i>${n}</span>`).join('')}</div>`;
  const note = (s) => `<div class="detail">${s}</div>`;
  function switcher(root, labels, fn, initial = 0) {
    const s = document.createElement('div');
    s.className = 'switch';
    s.setAttribute('role', 'group');
    labels.forEach((l, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = l;
      b.onclick = () => select(i);
      s.append(b);
    });
    root.prepend(s);
    function select(i) {
      [...s.children].forEach((b, j) => {
        b.classList.toggle('active', j === i);
        b.setAttribute('aria-pressed', String(i === j));
      });
      fn(i);
    }
    select(initial);
    return select;
  }
  function slot(root) {
    const el = document.createElement('div');
    el.className = 'stack';
    root.append(el);
    return el;
  }
  function sliders(root, labels, values, max, fn) {
    const controls = document.createElement('div');
    controls.className = 'stack';
    root.append(controls);
    labels.forEach((label, i) => {
      const row = document.createElement('label');
      row.className = 'slider-row';
      row.innerHTML = `<span>${label}</span><input type="range" min="0" max="${max[i]}" step="50" value="${values[i]}"><b>${values[i]} ms</b>`;
      const input = row.querySelector('input'),
        out = row.querySelector('b');
      input.oninput = () => {
        values[i] = +input.value;
        out.textContent = fmt(values[i]);
        fn(values);
      };
      controls.append(row);
    });
    return (next) => {
      next.forEach((v, i) => {
        values[i] = v;
        const row = controls.children[i];
        row.querySelector('input').value = v;
        row.querySelector('b').textContent = fmt(v);
      });
      fn(values);
    };
  }

  function tiles(items) {
    return (
      '<div class="tiles">' +
      items
        .map(
          ([label, value]) =>
            `<div class="tile"><b>${esc(label)}</b>${value ? '<span>' + esc(value) + '</span>' : ''}</div>`,
        )
        .join('') +
      '</div>'
    );
  }
  function experiment(description, buttons, logId, initial = '') {
    return `<div class="labbox"><p>${esc(description)}</p>${actions(buttons)}<div class="lablog" id="${logId}" role="status">${esc(initial)}</div></div>`;
  }
  function pipeline(stages, active) {
    return `<ol class="pipeline">${stages.map(([label, detail], i) => `<li class="${i === active ? 'current' : i < active ? 'complete' : ''}"><b>${esc(label)}</b><span>${esc(detail)}</span></li>`).join('')}</ol>`;
  }

  return {
    esc,
    fmt,
    sec,
    stat,
    stats,
    badge,
    actions,
    code,
    legend,
    note,
    switcher,
    slot,
    sliders,
    tiles,
    experiment,
    pipeline,
  };
})();
