'use strict';
const investigateLessons = (() => {
  const { fmt, sec, stats, actions, code, note, switcher, slot, experiment } =
    LabUI;
  const { C, svg, txt, rect, path, browser, comparisonChart, timingBreakdown } =
    LabGraphics;
  const { requestTimeline } = LabPlayback;
  function waterfall(root, context) {
    const duration = 2000;
    const area = slot(root);
    let player;
    context.signal.addEventListener('abort', () => player?.stop(), {
      once: true,
    });

    switcher(root, ['原始串行', '移除无效依赖'], (parallel) => {
      const previous = player?.snapshot();
      player?.stop();
      const start = parallel ? 1000 : 1500;
      const end = start + 300;
      const tasks = [
        ['应用初始化', 0, 400, C.blue],
        ['用户信息', 400, 700, C.green],
        ['权限查询', 700, 1000, C.green],
        ['字典查询', 1000, 1500, C.purple],
        ['订单列表', start, end, C.green],
      ];
      const example = parallel
        ? 'await loadPermissions();\nconst dictionary = loadDictionary();\nconst orders = await loadOrders();'
        : 'await loadPermissions();\nawait loadDictionary();\nconst orders = await loadOrders();';
      area.innerHTML =
        stats(
          ['订单 API 耗时', '300 ms'],
          ['订单数据返回', sec(end)],
          ['提前返回', parallel ? '500 ms' : '—'],
        ) +
        '<div class="request-timeline"></div>' +
        code(example) +
        note(
          '模拟耗时。两个方案都要先完成权限查询。订单返回后，界面若仍需字典才能呈现，应另行测量业务就绪时间。',
        );
      player = requestTimeline(
        area.querySelector('.request-timeline'),
        {
          tasks,
          duration,
          wait: parallel
            ? null
            : { row: 4, start: 1000, end: 1500, label: '等待字典' },
          describe(time) {
            let message;
            if (time < 1000)
              message =
                time < 400
                  ? '应用正在初始化'
                  : time < 700
                    ? '正在获取用户信息'
                    : '正在查询权限';
            else if (time < start) message = '权限已就绪，订单仍在等待字典';
            else if (time < end)
              message = parallel
                ? '权限已就绪，字典和订单正在并行请求'
                : '字典已返回，订单请求开始执行';
            else
              message =
                '订单数据已于 ' +
                sec(end) +
                ' 返回' +
                (parallel && time < 1500 ? '，字典仍在加载' : '');
            return message;
          },
        },
        previous,
      );
    });
  }
  function loading(r, context) {
    const $ = (id) => r.querySelector('#' + id);
    r.innerHTML =
      svg(
        600,
        135,
        txt(5, 14, 'Network', 12, 'start') +
          rect(5, 23, 132, 26, C.green) +
          txt(71, 40, 'API 300ms', 12, 'middle', '#fff') +
          path('M137 17V116', C.green, 2) +
          txt(5, 66, 'Main Thread', 12, 'start') +
          rect(137, 75, 170, 28, C.amber) +
          rect(309, 75, 155, 28, '#c69050') +
          rect(466, 75, 128, 28, C.purple) +
          txt(222, 93, '数据处理', 12, 'middle', '#fff') +
          txt(387, 93, '组件渲染', 12, 'middle', '#fff') +
          txt(530, 93, 'Layout', 12, 'middle', '#fff') +
          txt(
            365,
            123,
            '接口完成，主线程仍在工作',
            11,
            'middle',
            'var(--muted)',
          ),
      ) +
      experiment(
        '真实实验：打开 Chrome DevTools → Performance，开始录制，再运行实验。点击「测试响应」观察 UI 响应。CPU 工作总预算约 600 ms，切片主动让出主线程。',
        [
          ['block', '同步 Long Task'],
          ['yield', '拆分为短任务'],
          ['ping', '测试响应'],
        ],
        'tasklog',
        '准备就绪 · 只在点击时执行',
      );
    const progress = document.createElement('progress');
    progress.max = 20;
    progress.value = 0;
    progress.setAttribute('aria-label', 'CPU 工作完成进度');
    r.querySelector('.labbox').insertBefore(progress, $('tasklog'));
    let running = false,
      pings = 0;
    function burn(ms) {
      const start = performance.now();
      let a = 0;
      while (performance.now() - start < ms) {
        a += Math.sqrt(a + 1) % 97;
      }
      return a;
    }
    async function run(split) {
      if (running) return;
      running = true;
      const b = $('block'),
        y = $('yield'),
        log = $('tasklog');
      b.disabled = y.disabled = true;
      progress.value = 0;
      log.textContent = '正在执行…';
      await new Promise(requestAnimationFrame);
      await new Promise((z) => setTimeout(z, 20));
      if (context.signal.aborted) return;
      const start = performance.now(),
        name = split ? 'split-task' : 'long-task';
      performance.mark(name + ':start');
      if (split) {
        for (let i = 0; i < 20; i++) {
          if (context.signal.aborted) return;
          burn(30);
          progress.value = i + 1;
          await new Promise((z) => setTimeout(z, 0));
        }
      } else {
        burn(600);
        progress.value = 20;
      }
      performance.mark(name + ':end');
      performance.measure(name, name + ':start', name + ':end');
      if (!context.signal.aborted) {
        log.textContent = `${name}: ${(performance.now() - start).toFixed(1)} ms · 请在 Performance 面板检查任务与渲染机会`;
        b.disabled = y.disabled = false;
        running = false;
      }
    }
    $('block').onclick = () => run(false);
    $('yield').onclick = () => run(true);
    $('ping').onclick = () => {
      pings++;
      $('tasklog').textContent =
        '测试响应 #' + pings + ' @ ' + performance.now().toFixed(1) + ' ms';
    };
  }
  function inp(root) {
    timingBreakdown(root, {
      metric: '单次交互延迟',
      bottleneck: '最耗时阶段',
      threshold: 200,
      format: fmt,
      endpoints: ['用户输入', '下一帧呈现'],
      phases: [
        { name: '输入延迟', value: 550, max: 2000, color: C.amber },
        { name: '事件处理', value: 250, max: 1500, color: C.green },
        { name: '呈现延迟', value: 150, max: 1500, color: C.purple },
      ],
      presets: [
        { id: 'inp-yield', label: '减少输入排队', index: 0, value: 50 },
        { id: 'inp-work', label: '减少处理工作', index: 1, value: 50 },
        { id: 'inp-render', label: '减少呈现延迟', index: 2, value: 50 },
      ],
      resetId: 'inp-reset',
      description: '单次交互延迟模型，不是整个页面的 INP 测量。',
    });
  }
  function pdf(r) {
    const $ = (id) => r.querySelector('#' + id);
    let mode = 0,
      opened = false;
    const s = slot(r);
    function draw() {
      const eager = mode === 0,
        load = eager || opened;
      let g =
        rect(230, 5, 140, 37, 'var(--soft)', 'var(--line)') +
        txt(300, 28, 'App Entry', 13, 'middle', 'var(--ink)', true) +
        path(
          'M300 42V63H150V80 M300 63H450V80',
          load ? C.green : 'var(--line)',
          2,
        ) +
        rect(65, 80, 170, 54, 'var(--bright)', 'var(--green)') +
        txt(150, 102, 'OrderList', 14, 'middle', 'var(--ink)', true) +
        txt(150, 119, 'React / Table', 11, 'middle', 'var(--muted)') +
        rect(
          365,
          80,
          170,
          54,
          load ? '#dfc296' : 'var(--soft)',
          load ? C.amber : 'var(--line)',
        ) +
        txt(450, 102, 'PDFPreview', 14, 'middle', 'var(--ink)', true) +
        txt(
          450,
          119,
          eager ? 'static import' : 'dynamic import()',
          10,
          'middle',
          'var(--muted)',
        ) +
        path(
          'M450 134V160',
          load ? C.amber : 'var(--line)',
          2,
          load ? 'dash' : '',
        ) +
        rect(
          365,
          160,
          170,
          52,
          load ? '#dfc296' : 'var(--soft)',
          load ? C.amber : 'var(--line)',
        ) +
        txt(450, 182, 'pdfjs-dist', 13, 'middle', 'var(--ink)', true) +
        txt(
          450,
          199,
          load ? '已进入加载链路' : '尚未请求',
          11,
          'middle',
          'var(--muted)',
        ) +
        path(
          'M450 212V238',
          opened ? C.amber : 'var(--line)',
          2,
          opened ? 'dash' : '',
        ) +
        rect(
          365,
          238,
          170,
          40,
          opened ? '#dfc296' : 'var(--soft)',
          opened ? C.amber : 'var(--line)',
        ) +
        txt(450, 263, 'PDF Worker', 12) +
        txt(150, 158, '首屏核心业务', 12, 'middle', 'var(--green)', true);
      s.innerHTML =
        stats(
          [
            '首屏 JS（模拟）',
            eager ? '2.5 MB' : '0.5 MB',
            eager ? 'bad' : 'good',
          ],
          ['PDF 模块', load ? '已加载' : '未加载', load ? '' : 'good'],
        ) +
        `<div class="grid-bg">${svg(600, 290, g)}</div>` +
        actions([['pdfopen', opened ? '重置预览' : '点击 PDF 预览']]) +
        code(
          eager
            ? `import PDFPreview from './PDFPreview';\n// 即使 visible 为 false，静态依赖仍可能加载\n{visible && <PDFPreview />}`
            : `const PDFPreview = React.lazy(\n  () => import('./PDFPreview')\n);\n{visible && (\n  <Suspense fallback={<Loading />}>\n    <PDFPreview />\n  </Suspense>\n)}`,
        ) +
        note(
          opened
            ? '模拟用户点击：预览模块已加载，Worker 在初始化预览时请求；真实时机依配置而定。'
            : '教学模拟依赖图与示例体积，未引入实际 PDF.js；通过 Network 和 Bundle Analyzer 验证真实项目。',
        );
      $('pdfopen').onclick = () => {
        opened = !opened;
        draw();
      };
    }
    switcher(r, ['静态引入', '按需加载'], (i) => {
      mode = i;
      opened = false;
      draw();
    });
  }
  function tradeoff(r) {
    r.innerHTML = browser(4);
    const s = slot(r),
      bars = comparisonChart(r, ['核心订单页面', '首次 PDF 预览'], 3500),
      details = slot(r);
    switcher(r, ['静态引入', '点击后加载', '空闲时预加载'], (i) => {
      let a = [
        [3200, 200],
        [1500, 1700],
        [1500, 350],
      ][i];
      s.innerHTML = stats(
        ['业务就绪', sec(a[0]), i ? 'good' : 'bad'],
        ['首次预览', fmt(a[1]), i === 1 ? 'bad' : 'good'],
      );
      bars([
        [a[0], C.green],
        [a[1], C.amber],
      ]);
      details.innerHTML =
        note(
          i === 0
            ? '低频依赖进入首屏，所有访问承担成本。'
            : i === 1
              ? '仅点击用户承担等待。'
              : '假设预加载在点击前成功完成；未命中仍可能等待。',
        ) + note('模拟值。实际收益与点击时机、带宽竞争、CPU、缓存有关。');
    });
  }

  return { waterfall, loading, inp, pdf, tradeoff };
})();
