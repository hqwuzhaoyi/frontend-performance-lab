'use strict';
const measureLessons = (() => {
  const { fmt, sec, stats, code, note, slot, experiment } = LabUI;
  const { C, svg, txt, rect, path, browser, browserPreview, timingBreakdown } =
    LabGraphics;
  // The candidate outline stays on the chosen element even when motion is reduced.
  function paintOrder(root, step, context) {
    const ready = step === 4;
    const page = root.querySelector('.browser');
    page.lastElementChild.outerHTML = `<div class="measure-order">
      <h3 class="measure-title">订单列表</h3>
      <div class="measure-map"></div>
      <div class="measure-order-row"><span>${ready ? 'OD001　南京 → 上海　运输中' : '订单数据准备中'}</span><span class="measure-query">${ready ? '查询可用' : '查询待就绪'}</span></div>
    </div>`;
    const content = page.querySelector('.measure-order');
    const title = content.querySelector('h3');
    const map = content.querySelector('.measure-map');
    content.dataset.step = step;
    if (step >= 3)
      map.innerHTML =
        '<img src="./lessons/order-route.svg" width="840" height="236" alt="OD001 南京至上海运输路线主图">';
    if (step < 2) return;
    if (ready) {
      context.animate(content.querySelector('.measure-order-row'), [
        { opacity: 0.35, transform: 'translateY(6px)' },
        { opacity: 1, transform: 'none' },
      ]);
      return;
    }
    const target = step === 2 ? title : map;
    target.insertAdjacentHTML(
      'beforeend',
      '<span class="measure-outline" aria-hidden="true"></span><span class="measure-candidate">LCP 候选 · ' +
        (step === 2 ? '标题' : '主图') +
        '</span>',
    );
    if (step === 2) {
      context.animate(title, [{ opacity: 0.2 }, { opacity: 1 }]);
      return;
    }
    // Both targets share an offset parent; these distances stay correct when
    // the classroom scales its stage to fit a projector or phone.
    context.animate(map.querySelector('img'), [
      { opacity: 0.1 },
      { opacity: 1 },
    ]);
    context.animate(
      map.querySelector('.measure-outline'),
      [
        {
          left: title.offsetLeft - map.offsetLeft + 'px',
          top: title.offsetTop - map.offsetTop + 'px',
          width: title.offsetWidth + 'px',
          height: title.offsetHeight + 'px',
        },
        { left: '0px', top: '0px', width: '100%', height: '100%' },
      ],
      { duration: 850 },
    );
    context.animate(
      map.querySelector('.measure-candidate'),
      [{ opacity: 0 }, { opacity: 0, offset: 0.65 }, { opacity: 1 }],
      { duration: 850 },
    );
  }

  function milestones(r, context) {
    const p = [
      ['Navigation', '开始导航，订单页还没有画出内容。', 0],
      ['TTFB', '收到文档首字节，订单页仍然空白。', 200],
      ['FCP', '第一次读到“订单列表”。标题是当前最大的候选元素。', 650],
      [
        'LCP',
        '主图绘制出来，可见面积超过标题，成为本次访问最终的 LCP 候选。',
        1600,
      ],
      ['Business Ready', '订单数据、权限和查询操作均已就绪。', 2850],
    ];
    const s = slot(r);
    const xAt = (i) => 25 + (p[i][2] / 2850) * 550;
    let previous = 0;
    context.steps(p, (i) => {
      let g = path('M25 48H575', 'var(--line)', 3);
      g += path('M25 48H' + xAt(i), C.green, 3);
      p.forEach((n, j) => {
        const x = xAt(j);
        g +=
          `<circle cx="${x}" cy="48" r="${j === i ? 7 : 4}" fill="${j <= i ? C.green : C.gray}"/>` +
          txt(
            x,
            j % 2 ? 79 : 25,
            n[0],
            10,
            j === 0 ? 'start' : j === 4 ? 'end' : 'middle',
            j === i ? 'var(--green)' : 'var(--muted)',
            j === i,
          );
      });
      s.innerHTML =
        svg(600, 90, g) +
        browser(0) +
        stats([p[i][0], fmt(p[i][2])], ['里程碑', i + 1 + ' / 5']) +
        note('示意数据。LCP 与业务就绪的先后取决于本次访问。');
      paintOrder(s, i, context);
      const cursor = s.querySelectorAll('circle')[i];
      const from = previous === i ? Math.max(0, i - 1) : previous;
      context.animate(cursor, [
        {
          transform: 'translateX(' + (xAt(from) - xAt(i)) + 'px)',
          opacity: 0.25,
        },
        { transform: 'translateX(0px)', opacity: 1 },
      ]);
      previous = i;
    });
  }

  function vitals(r, context) {
    r.innerHTML =
      '<div class="metric-grid">' +
      [
        ['LCP', '≤ 2.5 s', '加载性能'],
        ['INP', '≤ 200 ms', '交互响应'],
        ['CLS', '≤ 0.1', '布局稳定性'],
      ]
        .map(
          ([a, b, c]) =>
            `<div class="metric"><b>${a}</b><em>${b}</em><span>${c}</span></div>`,
        )
        .join('') +
      '</div>';
    const scene = slot(r);
    context.steps(
      [
        ['LCP', '观察视口中最大内容元素何时呈现。'],
        ['INP', '一次交互经历排队、执行回调和呈现下一帧三个阶段。'],
        ['CLS', '右侧内容块被晚到的元素向下推移。'],
        ['业务就绪', '订单数据和核心操作全部可用后，才达到业务就绪。'],
      ],
      (i) => {
        r.querySelectorAll('.metric').forEach((card, index) => {
          card.classList.toggle('measure-active', i === index);
        });
        if (i === 0 || i === 3) {
          scene.innerHTML =
            browser(0) +
            note(
              i === 0
                ? '更大的合格主图绘制后，取代标题成为 LCP 候选。'
                : '自定义业务里程碑：订单数据、权限和核心操作均已可用。',
            );
          paintOrder(scene, i === 0 ? 3 : 4, context);
        } else if (i === 1) {
          scene.innerHTML =
            svg(
              600,
              110,
              rect(15, 30, 235, 34, C.amber) +
                rect(251, 30, 135, 34, C.green) +
                rect(387, 30, 180, 34, C.purple) +
                txt(132, 51, '输入延迟', 13, 'middle', '#fff') +
                txt(318, 51, '处理耗时', 13, 'middle', '#fff') +
                txt(477, 51, '呈现延迟', 13, 'middle', '#fff') +
                txt(15, 90, '输入', 12, 'start') +
                txt(567, 90, '下一帧', 12, 'end') +
                '<circle class="measure-feedback" cx="567" cy="22" r="5" fill="var(--green)"/>',
            ) + note('一次交互的示意。整页 INP 涵盖整个访问期间的合格交互。');
          context.animate(
            scene.querySelector('.measure-feedback'),
            [
              { transform: 'translateX(-552px)' },
              { transform: 'translateX(0px)' },
            ],
            { duration: 1250, easing: 'linear' },
          );
        } else {
          scene.innerHTML =
            svg(
              600,
              180,
              rect(15, 10, 270, 150, 'var(--soft)', 'var(--line)') +
                rect(315, 10, 270, 150, 'var(--soft)', 'var(--line)') +
                rect(30, 30, 240, 40, C.gray) +
                rect(30, 80, 240, 35, C.green) +
                '<g class="measure-grown">' +
                rect(330, 30, 240, 76, C.amber) +
                '</g>' +
                '<g class="measure-shifted">' +
                rect(330, 115, 240, 35, C.green) +
                '</g>' +
                txt(150, 175, '原布局', 11) +
                txt(450, 175, '意外布局偏移', 11),
            ) + note('CLS 记录意外布局偏移，数值没有时间单位。');
          context.animate(scene.querySelector('.measure-grown'), [
            { transform: 'scaleY(.53)' },
            { transform: 'scaleY(1)' },
          ]);
          context.animate(scene.querySelector('.measure-shifted'), [
            { transform: 'translateY(-35px)' },
            { transform: 'translateY(0px)' },
          ]);
        }
      },
    );
  }
  function lcp(root, context) {
    const stepValues = [
      [600, 1100, 350, 750],
      [600, 1100, 150, 750],
      [600, 100, 150, 750],
      [600, 100, 150, 100],
    ];
    const set = timingBreakdown(root, {
      metric: 'LCP（模拟）',
      bottleneck: '主要瓶颈',
      threshold: 2500,
      format: sec,
      phases: [
        { name: 'TTFB', value: 600, max: 3000, color: C.blue },
        { name: '资源加载延迟', value: 1100, max: 3000, color: C.amber },
        { name: '资源加载时长', value: 350, max: 3000, color: C.green },
        { name: '元素渲染延迟', value: 750, max: 3000, color: C.purple },
      ],
      presets: [
        { id: 'lcp-compress', label: '压缩图片', index: 2, value: 150 },
        { id: 'lcp-priority', label: '提前发现图片', index: 1, value: 100 },
        { id: 'lcp-render', label: '解除渲染阻塞', index: 3, value: 100 },
      ],
      resetId: 'lcp-reset',
      onChange() {
        // Manual slider and preset changes take over immediately, even mid-replay.
        const bar = root.querySelector('.breakdown');
        bar
          .getAnimations({ subtree: true })
          .forEach((animation) => animation.cancel());
      },
      description:
        '四段加总；图片型 LCP 教学模拟。真实优化会改变依赖关系，收益不保证独立。',
    });
    context.steps(
      [
        [
          '原始关键路径',
          '图片型 LCP 共 2.80 s，其中等待资源被发现就占了 1.10 s。',
        ],
        ['压缩图片', '把下载从 350 ms 减至 150 ms，总耗时只减少 200 ms。'],
        [
          '提前发现',
          '在压缩基础上让浏览器提前发现图片，资源加载延迟降至 100 ms。',
        ],
        ['解除渲染阻塞', '把最终渲染延迟降到 100 ms，观察四段的占比如何变化。'],
      ],
      (i) => {
        const segments = [...root.querySelector('.breakdown').children];
        const previousWidths = segments.map((segment) => segment.style.width);
        set(stepValues[i]);
        if (i === 0) {
          context.animate(
            root.querySelector('.breakdown'),
            [
              { clipPath: 'inset(0 100% 0 0)' },
              { clipPath: 'inset(0 0% 0 0)' },
            ],
            { duration: 850, easing: 'linear' },
          );
        } else {
          const replaying = segments.every(
            (segment, j) => segment.style.width === previousWidths[j],
          );
          const priorValues = stepValues[i - 1];
          const priorTotal = priorValues.reduce((sum, ms) => sum + ms, 0);
          segments.forEach((segment, j) => {
            const from = replaying
              ? (100 * priorValues[j]) / priorTotal + '%'
              : previousWidths[j];
            context.animate(segment, [
              { width: from },
              { width: segment.style.width },
            ]);
          });
        }
        const changed = segments[[1, 2, 1, 3][i]];
        context.animate(changed, [
          { filter: 'brightness(1.4)' },
          { filter: 'brightness(1)' },
        ]);
      },
    );
  }
  function business(r, context) {
    const $ = (id) => r.querySelector('#' + id);
    const showStage = browserPreview(r);
    r.insertAdjacentHTML(
      'beforeend',
      code(
        `performance.mark('orders:start');\n// 权限、核心数据和交互均已就绪\nperformance.mark('orders:ready');\nperformance.measure(\n  'orders:business-ready',\n  'orders:start', 'orders:ready'\n);`,
      ) +
        experiment(
          '真实 User Timing：模拟请求完成后记录业务就绪标记。',
          [['markrun', '运行打点实验']],
          'marklog',
        ),
    );
    let runId = 0;
    const measure = async () => {
      const id = ++runId;
      const b = $('markrun'),
        log = $('marklog');
      b.disabled = true;
      performance.clearMarks('orders:start');
      performance.clearMarks('orders:ready');
      performance.clearMeasures('orders:business-ready');
      showStage(2);
      performance.mark('orders:start');
      log.textContent = '模拟加载权限和订单…';
      context.animate(log, [{ opacity: 0.3 }, { opacity: 1 }], {
        duration: 500,
      });
      await new Promise((resolve) => setTimeout(resolve, 550));
      if (context.signal.aborted || id !== runId) return;
      showStage(4);
      performance.mark('orders:ready');
      const m = performance.measure(
        'orders:business-ready',
        'orders:start',
        'orders:ready',
      );
      if (!context.signal.aborted) {
        log.textContent =
          'orders:business-ready = ' +
          m.duration.toFixed(1) +
          ' ms（本机真实测量，业务请求为定时器模拟）';
        b.disabled = false;
        context.animate(r.querySelector('.mini-table'), [
          { clipPath: 'inset(0 0 90%)' },
          { clipPath: 'inset(0 0 0%)' },
        ]);
      }
    };
    $('markrun').onclick = measure;
    context.steps(
      [
        ['起点标记', '订单导航开始时记录 orders:start。'],
        ['业务准备中', '应用加载权限和订单，表格仍在等待数据。'],
        [
          '测量就绪',
          '运行一次真实的 User Timing 实验，观察终点标记和实际测得的间隔。',
        ],
      ],
      (i) => {
        runId++;
        $('markrun').disabled = false;
        showStage([0, 2, 4][i]);
        $('marklog').textContent = ['orders:start', '等待权限和订单…', ''][i];
        if (i === 2) {
          measure();
        } else if (i === 0) {
          context.animate($('marklog'), [
            { clipPath: 'inset(0 100% 0 0)' },
            { clipPath: 'inset(0)' },
          ]);
        } else {
          r.querySelectorAll('.skeleton').forEach((row, index) => {
            context.animate(
              row,
              [
                { clipPath: 'inset(0 100% 0 0)' },
                { clipPath: 'inset(0 0% 0 0)' },
              ],
              { delay: index * 55, fill: 'backwards' },
            );
          });
        }
      },
    );
  }

  return { milestones, vitals, lcp, business };
})();
