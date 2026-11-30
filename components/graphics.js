'use strict';
const LabGraphics = (() => {
  const { esc } = LabUI;
  const C = {
    green: '#66a48a',
    blue: '#7b98b9',
    amber: '#d3a15c',
    purple: '#a392c1',
    gray: '#a5b4ac',
    red: '#c5685c',
  };
  const svg = (w, h, contents, cls = 'diagram') =>
    `<svg class="${cls}" viewBox="0 0 ${w} ${h}" role="img" xmlns="http://www.w3.org/2000/svg">${contents}</svg>`;
  const txt = (
    x,
    y,
    s,
    size = 12,
    anchor = 'middle',
    color = 'var(--ink)',
    bold = false,
  ) =>
    `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-family="sans-serif" text-anchor="${anchor}" font-weight="${bold ? '650' : '400'}">${esc(s)}</text>`;
  const rect = (x, y, w, h, fill, stroke = 'none', r = 5, opacity = 1) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" opacity="${opacity}"/>`;
  const path = (d, color = 'var(--line)', width = 1.5, dash = '') =>
    `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" ${dash ? 'class="flow-dash"' : ''} stroke-linecap="round" stroke-linejoin="round"/>`;
  function iso(x, y, label, sub, kind, active = false) {
    const top = active ? '#c3e7ce' : '#e3ece4',
      front = active ? '#8dbda4' : '#b2c5b8',
      side = active ? '#619a80' : '#91aa9b',
      line = active ? '#367c60' : '#a0b1a5';
    let obj = '';
    if (kind === 'browser') {
      obj =
        rect(x - 30, y - 53, 60, 39, '#f8fbf7', line, 3) +
        rect(x - 26, y - 49, 52, 6, front) +
        rect(x - 26, y - 40, 18, 20, top) +
        path(`M${x - 4} ${y - 38}h24m-24 6h19m-19 6h22`, line, 2) +
        path(`M${x} ${y - 14}v7m-12 0h24`, line, 2);
    } else if (kind === 'db') {
      obj = `<ellipse cx="${x}" cy="${y - 42}" rx="25" ry="10" fill="${top}" stroke="${line}"/><path d="M${x - 25} ${y - 42}v26q25 19 50 0v-26" fill="${front}" stroke="${line}"/><ellipse cx="${x}" cy="${y - 42}" rx="25" ry="10" fill="${top}" stroke="${line}"/>${path(`M${x - 25} ${y - 29}q25 19 50 0`, line)}`;
    } else if (kind === 'doc') {
      obj =
        rect(x - 23, y - 54, 46, 46, '#f8fbf7', line, 3) +
        path(`M${x - 15} ${y - 41}h30m-30 8h24m-24 8h28m-28 8h18`, line, 2);
    } else if (kind === 'dns') {
      obj = `<circle cx="${x}" cy="${y - 33}" r="22" fill="${top}" stroke="${line}"/>${path(`M${x - 21} ${y - 33}h42m-21 -22q-16 22 0 44m0 -44q16 22 0 44m-19 -33h38m-38 22h38`, line)}`;
    } else {
      for (let j = 0; j < 2; j++) {
        let q = y - 17 - j * 14;
        obj += `<path d="M${x - 30} ${q}l30 -17 30 17-30 17Z" fill="${top}" stroke="${line}"/><path d="M${x - 30} ${q}v8l30 17v-8Z" fill="${front}" stroke="${line}"/><path d="M${x + 30} ${q}v8l-30 17v-8Z" fill="${side}" stroke="${line}"/>`;
      }
    }
    return `<g><path d="M${x - 49} ${y}l49 -27 49 27-49 27Z" fill="${top}" stroke="${line}"/><path d="M${x - 49} ${y}v10l49 27v-10Z" fill="${front}" stroke="${line}"/><path d="M${x + 49} ${y}v10l-49 27v-10Z" fill="${side}" stroke="${line}"/>${obj}${active ? `<circle cx="${x + 38}" cy="${y - 35}" r="5" fill="${C.green}"/>` : ''}${txt(x, y + 54, label, 13, 'middle', 'var(--ink)', true)}${txt(x, y + 69, sub, 10, 'middle', 'var(--muted)')}</g>`;
  }
  function browser(stage = 4) {
    const header =
      '<div class="browser-top"><i></i><i></i><i></i><span class="address">🔒 orders.example.com/orders</span></div>';
    let body =
      stage === 0
        ? '<div class="center"><div><span class="spinner"></span><p>正在访问订单管理系统…</p></div></div>'
        : stage === 1
          ? '<div class="center"><div><strong>运输管理平台</strong><p>应用正在初始化…</p></div></div>'
          : `<div class="browser-body"><div class="mini-side">工作台<b>订单管理</b>运单管理<br>车辆管理<br>数据统计</div><div class="mini-content"><h3>订单列表</h3><div class="searchline"><span class="fake-input">订单编号</span><span class="fake-input">运输状态 ▾</span><span class="fake-btn">查询</span></div>${
              stage < 4
                ? Array.from(
                    { length: 6 },
                    (_, i) =>
                      `<span class="skeleton" style="width:${100 - (i % 3) * 9}%"></span>`,
                  ).join('')
                : `<table class="mini-table"><thead><tr><th>订单号</th><th>运输线路</th><th>状态</th><th>回单</th></tr></thead><tbody>${[
                    ['OD001', '南京—上海', '运输中'],
                    ['OD002', '杭州—苏州', '已完成'],
                    ['OD003', '上海—合肥', '待发货'],
                    ['OD004', '南京—北京', '运输中'],
                    ['OD005', '武汉—长沙', '已完成'],
                  ]
                    .map(
                      (r) =>
                        `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td style="color:var(--green)">PDF ↗</td></tr>`,
                    )
                    .join(
                      '',
                    )}</tbody></table><div class="caption" style="text-align:right;margin-top:7px">共 1280 条 · ‹ 1 2 3 ›</div>`
            }</div></div>`;
    return `<div class="browser">${header}${body}</div>`;
  }
  function browserPreview(root, initial = 4) {
    const frame = document.createElement('div');
    frame.className = 'business-preview';
    root.append(frame);
    let current;
    function update(stage) {
      if (stage !== current) {
        frame.innerHTML = browser(stage);
        current = stage;
      }
    }
    update(initial);
    return update;
  }
  // Keep bar elements mounted when filters or strategies change.
  function comparisonChart(root, labels, maximum, unit = ' ms') {
    const chart = LabUI.slot(root);
    chart.innerHTML = labels
      .map(
        (label) =>
          `<div class="chart-row"><div><span>${esc(label)}</span><b></b></div><div class="bar"><div></div></div></div>`,
      )
      .join('');
    const rows = Array.from(chart.children, (row) => ({
      value: row.querySelector('b'),
      fill: row.querySelector('.bar > div'),
    }));
    return function update(series) {
      series.forEach(([value, color], i) => {
        rows[i].value.textContent = value + unit;
        rows[i].fill.style.width = Math.min(100, (value / maximum) * 100) + '%';
        rows[i].fill.style.background = color;
      });
    };
  }
  function timingBreakdown(
    root,
    {
      metric,
      bottleneck,
      threshold,
      format,
      phases,
      presets,
      resetId,
      description,
      endpoints,
      onChange,
    },
  ) {
    const { fmt, stats, legend, sliders, actions, note, slot } = LabUI;
    const initial = phases.map((phase) => phase.value);
    const values = initial.slice();
    const names = phases.map((phase) => phase.name);
    const summary = slot(root);
    const chart = slot(root);
    chart.innerHTML =
      (endpoints
        ? `<div class="bounds"><span>${endpoints[0]}</span><span>${endpoints[1]}</span></div>`
        : '') +
      '<div class="bar breakdown">' +
      phases
        .map((phase) => `<div style="background:${phase.color}"><b></b></div>`)
        .join('') +
      '</div>' +
      legend(phases.map((phase) => [phase.name, phase.color]));
    const segments = [...chart.querySelector('.bar').children];
    function draw() {
      const total = values.reduce((a, b) => a + b, 0),
        largest = Math.max(...values);
      summary.innerHTML = stats(
        [metric, format(total), total <= threshold ? 'good' : 'bad'],
        [bottleneck, largest ? names[values.indexOf(largest)] : '—'],
      );
      segments.forEach((segment, i) => {
        const share = total ? values[i] / total : 0;
        segment.style.width = share * 100 + '%';
        segment.firstElementChild.textContent =
          share > 0.13 ? fmt(values[i]) : '';
        segment.title = names[i] + ' · ' + fmt(values[i]);
      });
      onChange?.(values);
    }
    const set = sliders(
      root,
      names,
      values,
      phases.map((phase) => phase.max),
      draw,
    );
    root.insertAdjacentHTML(
      'beforeend',
      actions([...presets.map((p) => [p.id, p.label]), [resetId, '重置']]) +
        note(description),
    );
    presets.forEach(
      ({ id, index, value }) =>
        (root.querySelector('#' + id).onclick = () => {
          const next = values.slice();
          next[index] = value;
          set(next);
        }),
    );
    root.querySelector('#' + resetId).onclick = () => set(initial);
    draw();
    return set;
  }

  return {
    C,
    svg,
    txt,
    rect,
    path,
    iso,
    browser,
    browserPreview,
    comparisonChart,
    timingBreakdown,
  };
})();
