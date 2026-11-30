'use strict';
const investigateLessons = (() => {
  const { fmt, sec, stats, actions, code, note, switcher, slot, experiment } =
    LabUI;
  const { C, svg, txt, rect, path, comparisonChart, timingBreakdown } =
    LabGraphics;
  const { requestTimeline } = LabPlayback;
  function waterfall(root, context) {
    const duration = 2000;
    const area = slot(root);
    let player;
    context.signal.addEventListener('abort', () => player?.stop(), {
      once: true,
    });

    context.steps(
      [
        ['原始串行', '播放原始请求序列，先定位 300 ms 的订单请求。'],
        [
          '等待字典',
          '停在 1.30 s。权限已返回，订单却仍在等字典。斜纹区域就是这段额外等待。',
        ],
        [
          '移除无效依赖',
          '在同一个 1.30 s 时刻查看并行方案。订单已经返回，字典仍在加载。',
        ],
      ],
      (index) => {
        const parallel = index === 2;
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
        player = requestTimeline(area.querySelector('.request-timeline'), {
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
        });
        player.segment(index ? 1000 : 0, index ? 1300 : duration);
        if (index === 1) {
          const wait = area.querySelector('.wf-wait');
          context.animate(wait, [{ width: '0%' }, { width: wait.style.width }]);
        } else if (parallel) {
          const orders = area.querySelectorAll('.wf-span')[tasks.length - 1];
          context.animate(orders, [{ left: '75%' }, { left: orders.style.left }]);
        }
      },
    );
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
    let stepVersion = 0;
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
      const version = stepVersion;
      running = true;
      const b = $('block'),
        y = $('yield'),
        log = $('tasklog');
      b.disabled = y.disabled = true;
      progress.value = 0;
      log.textContent = '正在执行…';
      await new Promise(requestAnimationFrame);
      await new Promise((z) => setTimeout(z, 20));
      if (context.signal.aborted || version !== stepVersion) return;
      const start = performance.now(),
        name = split ? 'split-task' : 'long-task';
      performance.mark(name + ':start');
      if (split) {
        for (let i = 0; i < 20; i++) {
          if (context.signal.aborted || version !== stepVersion) return;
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
    const originalDiagram = r.querySelector('svg').innerHTML;
    context.steps(
      [
        [
          '网络完成',
          '订单接口已结束，但处理数据、组件渲染和布局仍占用主线程。',
        ],
        [
          '长任务',
          '连续的同步工作占住线程。沿着长条看，直到任务结束才有机会处理新的输入。',
        ],
        [
          '切片让出',
          '同样的计算拆成短任务。留白处是调度机会，浏览器可以处理输入或更新画面。',
        ],
      ],
      (i) => {
        stepVersion++;
        running = false;
        $('block').disabled = $('yield').disabled = false;
        progress.value = 0;
        $('tasklog').textContent = '准备就绪 · 只在点击时执行';
        const diagram = r.querySelector('svg');
        diagram.classList.add('loading-timeline');
        const taskRow =
          i === 2
            ? Array.from({ length: 20 }, (_, j) =>
                rect(137 + j * 22.5, 75, 18, 28, C.amber),
              ).join('')
            : rect(137, 75, 360, 28, C.amber);
        if (i > 0)
          diagram.innerHTML =
            txt(5, 14, 'Network', 12, 'start') +
            rect(5, 23, 132, 26, C.green) +
            txt(71, 41, 'API 300 ms', 12) +
            txt(5, 68, 'Main Thread', 12, 'start') +
            taskRow +
            txt(
              360,
              125,
              i === 2 ? '20 × 30 ms · 间隙处可处理输入和绘制' : '600 ms 连续工作',
              12,
            );
        else diagram.innerHTML = originalDiagram;
        let delay = 0;
        diagram.querySelectorAll('rect').forEach((block, index) => {
          const duration = index === 0 ? 360 : 2 * Number(block.getAttribute('width'));
          context.animate(block, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
            duration, delay, easing: 'linear', fill: 'backwards',
          });
          delay += duration + (i === 2 ? 30 : 0);
        });
      },
    );
    $('block').onclick = () => run(false);
    $('yield').onclick = () => run(true);
    $('ping').onclick = () => {
      pings++;
      $('tasklog').textContent =
        '测试响应 #' + pings + ' @ ' + performance.now().toFixed(1) + ' ms';
    };
  }
  function inp(root, context) {
    const replay = document.createElement('section');
    replay.className = 'inp-replay';
    replay.setAttribute('aria-label', '同一段索引整理对点击与滚动补行的影响');
    root.append(replay);
    // Simulate two alternative inputs arriving with the same amount of CPU work left.
    // The scroll position can advance on the compositor before JS supplies fresh rows.
    const orders = ['OD001　南京 → 上海', 'OD002　杭州 → 苏州', 'OD003　上海 → 合肥',
      'OD004　南京 → 北京', 'OD005　武汉 → 长沙'];
    const gestureMs = 600, frameMs = 1000 / 60, slowMotion = 2.5;
    function showInputs([waiting, handling, painting]) {
      const total = waiting + handling + painting;
      const nextFrame = ms => Math.ceil(ms / frameMs - 1e-8) * frameMs;
      const scrollCaption = waiting
        ? '滑块先动，约 ' + fmt(nextFrame(waiting)) + ' 后可补行'
        : '主线程空闲，下一帧可补行';
      replay.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
      replay.innerHTML =
        '<div class="inp-work"><b>同一段订单索引整理</b><span>输入抵达时还剩 ' + fmt(waiting) + '</span>' +
        '<i class="inp-work-progress" aria-hidden="true"></i></div>' +
        '<div class="inp-pair"><div><b>点击筛选</b><div class="inp-window"><span>已筛选 · 运输中</span>' +
        '<span class="inp-before-filter" aria-hidden="true">全部订单</span></div><small>' + fmt(total) + ' 后画出结果</small></div>' +
        '<div><b>滚动订单 · 60 Hz</b><div class="inp-window"><div class="inp-order-strip">' +
        orders.map(order => '<span>' + order + '</span>').join('') +
        '</div><div class="inp-scroll-track"><i></i></div></div><small>' + scrollCaption + '</small></div></div>';
      if (waiting) {
        context.animate(replay.querySelector('.inp-work-progress'),
          [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
          { duration: waiting * slowMotion, easing: 'linear' });
      }
      if (total) {
        context.animate(replay.querySelector('.inp-before-filter'),
          [{ opacity: 1, easing: 'steps(1, end)' }, { opacity: 0 }],
          { duration: total * slowMotion, easing: 'linear' });
      }
      context.animate(replay.querySelector('.inp-scroll-track i'),
        [{ top: '0%' }, { top: '65%' }], { duration: gestureMs * slowMotion, easing: 'linear' });

      // Commit at the first available frame, coalescing rows skipped while busy.
      const end = nextFrame(Math.max(gestureMs, waiting));
      const positions = new Map([[0, 0]]);
      for (let row = 1; row < orders.length; row++) {
        const due = gestureMs * row / (orders.length - 1);
        positions.set(nextFrame(Math.max(waiting, due)), row);
      }
      const frames = [...positions].map(([ms, row]) => ({
        offset: ms / end, transform: 'translateY(-' + row / orders.length * 100 + '%)',
        easing: 'steps(1, end)',
      }));
      context.animate(replay.querySelector('.inp-order-strip'), frames,
        { duration: end * slowMotion, easing: 'linear' });
    }
    const set = timingBreakdown(root, {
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
      onChange: showInputs,
      description: '单次交互延迟模型，不是整个页面的 INP 测量。',
    });
    context.steps(
      [
        ['输入排队', '索引整理让筛选点击排队 550 ms。换成滚动，滑块已经移动，虚拟列表仍显示旧行 OD001，线程空出来才追上。'],
        ['让出线程', '排队缩短到 50 ms。滚动条可以独立移动，主线程空出来后补画新行。连续滚动不计入 INP。'],
        [
          '减少回调工作',
          '把处理时间从 250 ms 减到 50 ms，下一帧仍需等待渲染。',
        ],
        ['加快呈现', '将最后一段减至 50 ms，本次交互在 150 ms 内完成。'],
      ],
      (i) =>
        set(
          [
            [550, 250, 150],
            [50, 250, 150],
            [50, 50, 150],
            [50, 50, 50],
          ][i],
        ),
    );
  }
  function pdf(r, context) {
    const $ = (id) => r.querySelector('#' + id);
    let mode = 0,
      opened = false;
    const s = slot(r);
    function dependency(route, color, level, active = true) {
      return path(route, 'var(--line)', 2) + (active
        ? `<path d="${route}" data-depth="${level}" pathLength="1" stroke-dasharray="1" stroke="${color}" stroke-width="3" fill="none"/>`
        : '');
    }
    function draw() {
      const eager = mode === 0,
        load = eager || opened;
      let g =
        rect(230, 5, 140, 37, 'var(--soft)', 'var(--line)') +
        txt(300, 28, 'App Entry', 13, 'middle', 'var(--ink)', true) +
        dependency('M300 42V63H150V80', C.green, 0) +
        dependency('M300 42V63H450V80', C.amber, 0, load) +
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
        dependency('M450 134V160', C.amber, 1, load) +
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
        dependency('M450 212V238', C.amber, 2, opened) +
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
      s.querySelectorAll('[data-depth]').forEach(edge => {
        context.animate(edge, [{ strokeDashoffset: '1' }, { strokeDashoffset: '0' }], {
          duration: 600, delay: Number(edge.dataset.depth) * 600, easing: 'linear', fill: 'backwards',
        });
      });
      $('pdfopen').onclick = () => {
        opened = !opened;
        draw();
      };
    }
    context.steps(
      [
        ['静态引入', '预览模块随首屏加载，订单页面要承担 2.5 MB 的示例脚本。'],
        ['按需加载', '把预览拆为独立入口，启动时只请求 0.5 MB 核心脚本。'],
        ['打开预览', '用户首次预览时才加载 PDF 模块并启动 Worker。'],
      ],
      (i) => {
        mode = i ? 1 : 0;
        opened = i === 2;
        draw();
      },
    );
  }
  function tradeoff(r, context) {
    const s = slot(r),
      bars = comparisonChart(r, ['核心订单页面', '首次 PDF 预览'], 3500),
      details = slot(r);
    context.steps(
      [
        ['静态引入', '预览准备较快，首屏业务就绪却要 3.20 s。'],
        ['点击后加载', '业务就绪提前到 1.50 s，首次预览需要等待 1.70 s。'],
        ['空闲时预加载', '假设点击前已完成预加载，首次预览缩短至 350 ms。'],
      ],
      (i) => {
        const values = [
          [3200, 200],
          [1500, 1700],
          [1500, 350],
        ];
        const times = values[i];
        const fills = [...r.querySelectorAll('.chart-row .bar > div')];
        const previous = values[i - 1] || [0, 0];
        s.innerHTML = stats(
          ['业务就绪', sec(times[0]), i ? 'good' : 'bad'],
          ['首次预览', fmt(times[1]), i === 1 ? 'bad' : 'good'],
        );
        bars([
          [times[0], C.green],
          [times[1], C.amber],
        ]);
        fills.forEach((fill, j) => {
          const startWidth = previous[j] / 3500 * 100 + '%';
          context.animate(fill, [{ width: startWidth }, { width: fill.style.width }], { duration: 900 });
        });
        details.innerHTML =
          note(
            i === 0
              ? '低频依赖进入首屏，所有访问承担成本。'
              : i === 1
                ? '仅点击用户承担等待。'
                : '假设预加载在点击前成功完成；未命中仍可能等待。',
          ) + note('模拟值。实际收益与点击时机、带宽竞争、CPU、缓存有关。');
      },
    );
  }

  return { waterfall, loading, inp, pdf, tradeoff };
})();
