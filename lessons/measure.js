'use strict';
const measureLessons = (() => {
  const { fmt, sec, stats, code, note, switcher, slot, experiment } = LabUI;
  const { C, svg, txt, rect, path, browser, browserPreview, timingBreakdown } =
    LabGraphics;
  function milestones(r, context) {
    const p = [
      ['Navigation', '开始导航', 0],
      ['TTFB', '收到首字节', 200],
      ['FCP', '首次内容绘制', 650],
      ['LCP', '最大内容候选呈现', 1600],
      ['Business Ready', '业务可操作', 2850],
    ];
    const s = slot(r);
    context.steps(p, (i) => {
      let g = path('M25 48H575', 'var(--line)', 3);
      p.forEach((n, j) => {
        let x = 25 + (n[2] / 2850) * 550;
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
        browser(i === 0 ? 0 : i === 1 ? 0 : i === 2 ? 1 : i === 3 ? 3 : 4) +
        stats([p[i][0], fmt(p[i][2])], ['里程碑', i + 1 + ' / 5']) +
        note(p[i][1] + '。示意数据；LCP 不一定先于 Business Ready。');
    });
  }
  function vitals(r, context) {
    const $ = (id) => r.querySelector('#' + id);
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
      '</div><div class="stack" id="vital-visual"></div>';
    let s = $('vital-visual');
    context.steps(
      [
        ['LCP', '观察视口中最大内容元素何时呈现。'],
        ['INP', '一次交互经历排队、执行回调和呈现下一帧三个阶段。'],
        ['CLS', '右侧内容块被晚到的元素向下推移。'],
        ['业务就绪', '订单数据和核心操作全部可用后，才达到业务就绪。'],
      ],
      (i) => {
        let old = s.querySelector('.vital-body');
        if (old) old.remove();
        const div = document.createElement('div');
        div.className = 'vital-body stack';
        div.innerHTML = [
          browser(3) +
            note('最大符合条件的内容元素呈现。图片/文本等可能成为候选。'),
          svg(
            600,
            110,
            rect(15, 30, 235, 34, C.amber) +
              rect(251, 30, 135, 34, C.green) +
              rect(387, 30, 180, 34, C.purple) +
              txt(132, 51, '输入延迟', 13, 'middle', '#fff') +
              txt(318, 51, '处理耗时', 13, 'middle', '#fff') +
              txt(477, 51, '呈现延迟', 13, 'middle', '#fff') +
              txt(15, 90, 'Input', 12, 'start') +
              txt(567, 90, 'Next Paint', 12, 'end'),
          ) + note('示意一次交互；INP 基于整个页面生命周期内的交互。'),
          svg(
            600,
            180,
            rect(15, 10, 270, 150, 'var(--soft)', 'var(--line)') +
              rect(315, 10, 270, 150, 'var(--soft)', 'var(--line)') +
              rect(30, 30, 240, 40, C.gray) +
              rect(30, 80, 240, 50, C.green) +
              rect(330, 30, 240, 76, C.amber) +
              '<g class="layout-shift">' +
              rect(330, 115, 240, 35, C.green) +
              '</g>' +
              txt(150, 175, '原布局', 11) +
              txt(450, 175, '意外布局偏移', 11),
          ) +
            note('布局偏移度量不带时间单位；关注意外移动，而非正常交互预期。'),
          browser(4) +
            note('自定义业务里程碑：订单数据、权限和核心操作均已可用。'),
        ][i];
        s.append(div);
      },
    );
  }
  function lcp(root, context) {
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
      (i) =>
        set(
          [
            [600, 1100, 350, 750],
            [600, 1100, 150, 750],
            [600, 100, 150, 750],
            [600, 100, 150, 100],
          ][i],
        ),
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
        if (i === 2) measure();
      },
    );
  }

  return { milestones, vitals, lcp, business };
})();
