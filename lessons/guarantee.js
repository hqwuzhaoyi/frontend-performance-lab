'use strict';
const guaranteeLessons = (() => {
  const { sec, stats, badge, actions, note, switcher, slot, tiles, pipeline } =
    LabUI;
  const { C, svg, txt, iso, comparisonChart } = LabGraphics;
  const { playbackButtons, packetPlayer } = LabPlayback;

  // Animate the measured length against a fixed axis. The printed number and
  // inline width always hold the current result, even with motion disabled.
  function measuredBars(root, context, labels, maximum, unit) {
    const update = comparisonChart(root, labels, maximum, unit);
    const fills = [...root.querySelectorAll('.chart-row .bar > div')];
    let animations = [];
    return (series, startValues) => {
      const from = startValues
        ? startValues.map((value) => (100 * value / maximum) + '%')
        : fills.map((fill) => fill.style.width || '0%');
      for (const animation of animations) animation?.cancel();
      animations = [];
      update(series);
      fills.forEach((fill, index) => {
        if (from[index] !== fill.style.width)
          animations.push(context.animate(fill, [
            { width: from[index] }, { width: fill.style.width },
          ]));
      });
    };
  }
  function addLimitLine(lane) {
    const line = document.createElement('i');
    line.className = 'chart-limit';
    line.setAttribute('aria-hidden', 'true');
    lane.append(line);
    return line;
  }
  function reveal(context, element, delay = 0) {
    context.animate(element, [
      { opacity: 0.25, transform: 'translateY(4px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 320, delay, fill: 'backwards' });
  }

  function rum(r, context) {
    let vers = 0, device = 0, syncingFilters = true;
    const s = slot(r);
    const bars = measuredBars(r, context, ['P50', 'P75', 'P95'], 5000);
    const p75Row = r.querySelectorAll('.chart-row')[1];
    const reference = addLimitLine(p75Row.querySelector('.bar'));
    const details = slot(r);
    const groups = [[2300, 1250], [3100, 1450]];
    const percentiles = (p75) => [Math.round(p75 * .63), p75, Math.round(p75 * 1.48)];
    function draw(previousGroupP75) {
      const v = groups[vers][device], baseline = groups[0][device];
      const [p50, p75, p95] = percentiles(v);
      const sample = device === 0 ? 1420 : 920;
      s.innerHTML = stats(
        ['业务就绪 P75', sec(v), v > 2500 ? 'bad' : 'good'],
        ['样本量', sample.toLocaleString()],
      );
      bars([
        [p50, C.blue],
        [p75, v > 2500 ? C.amber : C.green],
        [p95, C.purple],
      ], previousGroupP75 == null ? undefined : percentiles(previousGroupP75));
      reference.style.left = (100 * baseline / 5000) + '%';
      p75Row.querySelector('span').textContent = 'P75 · 同设备 V1.0 基线 ' + sec(baseline);
      details.innerHTML =
        tiles([
          ['版本', 'V1.' + vers + ' · orders'],
          ['设备', device ? '高性能桌面' : '普通笔记本'],
        ]) +
        note('虚构 RUM 分组数据。P75 是组内分位数，不可直接平均为全局 P75。');
    }
    const selectVersion = switcher(
      r,
      ['V1.0 基线', 'V1.1 新版'],
      (i) => {
        vers = i;
        if (!syncingFilters) draw();
      },
      0,
    );
    const holder = document.createElement('div');
    r.insertBefore(holder, s);
    const selectDevice = switcher(holder, ['普通笔记本', '高性能桌面'], (i) => {
      device = i;
      if (!syncingFilters) draw();
    });
    context.steps(
      [
        ['旧版基线', '先看普通笔记本的旧版 P75，作为对照基线。'],
        ['比较新版本', '保持设备相同，只切换版本。P75 从 2.30 s 升至 3.10 s。'],
        [
          '切换设备',
          '在同一新版中切到高性能桌面，P75 只有 1.45 s。分组解释了本地难以复现的原因。',
        ],
      ],
      (i) => {
        syncingFilters = true;
        selectVersion(i ? 1 : 0);
        selectDevice(i === 2 ? 1 : 0);
        syncingFilters = false;
        draw([0, groups[0][0], groups[1][0]][i]);
      },
    );
  }
  function chunk(r, context) {
    let stop;
    const $ = (id) => r.querySelector('#' + id);
    let deployed = false,
      keep = false;
    const s = slot(r);
    function draw() {
      stop?.();
      let ok = !deployed || keep;
      const g =
        iso(130, 100, 'Browser', '旧版 V1 会话', 'browser', true) +
        iso(470, 100, 'CDN', '资源版本仓库', 'server', true) +
        `<path data-packet-path d="M185 100H415" fill="none" stroke="${ok ? C.green : C.red}" stroke-dasharray="5 4"/><circle class="packet" r="5" fill="${ok ? C.green : C.red}"/>` +
        txt(300, 82, 'GET preview.a12.js', 12, 'middle', 'var(--muted)') +
        '<g class="chunk-response">' + txt(
          300,
          185,
          ok ? '200 OK' : '404 ChunkLoadError',
          17,
          'middle',
          ok ? C.green : C.red,
          true,
        ) + '</g>';
      s.innerHTML =
        `<div class="grid-bg">${svg(600, 205, g)}</div>` +
        tiles([
          ['浏览器会话', 'V1 · 未刷新'],
          ['CDN', !deployed ? 'V1 资源' : keep ? 'V1 + V2 资源' : '仅 V2 资源'],
        ]) +
        badge(ok ? '资源可用' : '模拟加载失败', ok) +
        actions([
          ['deploy', deployed ? '重置为 V1' : '发布 V2'],
          ['retain', keep ? '不保留旧资源' : '保留旧资源'],
        ]) +
        note(
          '模拟旧会话发起路由懒加载请求。线上还需处理缓存、API 兼容和异常恢复。',
        ) +
        playbackButtons('packet-controls');
      stop = packetPlayer(s, context.signal);
      reveal(context, s.querySelector('.tiles .tile:last-child'));
      reveal(context, s.querySelector('.chunk-response'), 280);
      $('deploy').onclick = () => {
        deployed = !deployed;
        draw();
      };
      $('retain').onclick = () => {
        keep = !keep;
        draw();
      };
    }
    context.steps(
      [
        ['旧版会话', '浏览器按 V1 文档中的文件名请求预览模块，CDN 返回 200。'],
        ['发布 V2', '只保留 V2 资源后，旧会话仍会发出 V1 请求，得到 404。'],
        ['保留旧资源', '让两个版本的静态资源共存，观察旧文件请求恢复成功。'],
      ],
      (i) => {
        deployed = i > 0;
        keep = i === 2;
        draw();
      },
    );
  }
  function budget(root, context) {
    let size = 2500,
      limit = 800;
    const summary = slot(root);
    const maximum = 3000;
    const chart = measuredBars(root, context, ['基线', '新版本'], maximum, ' KB');
    const limits = [...root.querySelectorAll('.chart-row .bar')].map(addLimitLine);
    root.insertAdjacentHTML(
      'beforeend',
      `<div class="labbox"><p>预算单位：模拟未压缩首屏 JS 大小</p><label class="slider-row"><span>最大允许体积</span><input id="budgetinput" type="range" min="500" max="3000" step="100" value="800"><b id="budgetval"></b></label></div>` +
        actions([['ci', '运行 CI 预算检查']]),
    );
    const result = slot(root),
      input = root.querySelector('#budgetinput');
    function draw(startValues) {
      summary.innerHTML = stats(
        ['首屏 JS', size + ' KB', size <= limit ? 'good' : 'bad'],
        ['预算', limit + ' KB'],
      );
      root.querySelector('#budgetval').textContent = limit + ' KB';
      chart([
        [500, C.green],
        [size, size <= limit ? C.green : C.amber],
      ], startValues);
      limits.forEach((line) => {
        line.style.left = (100 * limit / maximum) + '%';
        line.title = '预算 ' + limit + ' KB';
      });
      result.innerHTML = note('尚未执行 CI 检查。');
    }
    input.oninput = () => {
      limit = Number(input.value);
      draw();
    };
    const runCheck = (delay = 0) => {
      const ok = size <= limit;
      result.innerHTML = badge(
        ok ? 'PASS · 允许进入下一阶段' : 'FAIL · 阻断发布，检查新增依赖',
        ok,
      );
      reveal(context, result.querySelector('.signal'), delay);
    };
    root.querySelector('#ci').onclick = () => runCheck();
    let syncingMode = true;
    const selectMode = switcher(
      root,
      ['PDF 静态引入', 'PDF 按需加载'],
      (index) => {
        size = index ? 500 : 2500;
        if (!syncingMode) draw();
      },
    );
    context.steps(
      [
        ['设定预算', '首屏脚本的体积上限设为 800 KB，基线为 500 KB。'],
        ['检查静态引入', '新增预览依赖后首屏达到 2500 KB，本次预算检查失败。'],
        [
          '验证按需加载',
          '将 PDF 改为按需加载，首屏回落到 500 KB，重新计算检查结果。',
        ],
      ],
      (i) => {
        limit = 800;
        input.value = limit;
        syncingMode = true;
        selectMode(i === 2 ? 1 : 0);
        syncingMode = false;
        const before = [0, 500, 2500][i];
        draw([i === 0 ? 0 : 500, before]);
        if (i) runCheck(420);
        else limits.forEach((line) => context.animate(line, [
          { transform: 'scaleY(0)' }, { transform: 'scaleY(1)' },
        ]));
      },
    );
  }
  function release(r, context) {
    const $ = (id) => r.querySelector('#' + id);
    let mode = 0,
      ran = false;
    const s = slot(r);
    const data = [
      { p: 2200, e: 0.2, n: 1200, success: 99.7 },
      { p: 3400, e: 1.8, n: 1300, success: 96.3 },
      { p: 2100, e: 0.1, n: 16, success: 100 },
    ];
    function draw() {
      const d = data[mode],
        ok = d.n >= 200 && d.p <= 2640 && d.e <= 0.5 && d.success >= 99;
      let decision =
        d.n < 200
          ? 'HOLD · 样本不足，继续观察'
          : ok
            ? 'PASS · 可以按计划扩大灰度'
            : 'STOP · 暂停 / 排查 / 视情况回滚';
      s.innerHTML =
        pipeline(
          [
            ['基线', 'V1'],
            ['灰度', '5%'],
            [
              '全量',
              ran ? (ok ? '允许' : d.n < 200 ? '继续观察' : '暂停') : '待定',
            ],
          ],
          ran && ok ? 2 : 1,
        ) +
        stats(
          ['Business Ready P75', sec(d.p), d.p <= 2640 ? 'good' : 'bad'],
          ['JS 异常率', d.e + '%', d.e <= 0.5 ? 'good' : 'bad'],
          ['有效样本', d.n, d.n >= 200 ? 'good' : 'bad'],
          ['业务成功率', d.success + '%', d.success >= 99 ? 'good' : 'bad'],
        ) +
        actions([['gate', '执行灰度决策']]) +
        (ran
          ? badge(decision, ok)
          : note(
              '等待评估 · 基线 P75 为 2.2s，容许 +20%；异常率 ≤ 0.5%，成功率 ≥ 99%，最少 200 样本。',
            )) +
        note(
          '所有阈值与数据均为教学模拟。真实灰度还要控制观察窗口、分组可比性和回滚条件。',
        );
      const cards = [...s.querySelectorAll('.stat')];
      const thresholds = ['门槛 ≤ 2.64 s', '门槛 ≤ 0.5%', '至少 200 例', '门槛 ≥ 99%'];
      cards.forEach((card, index) => {
        const threshold = document.createElement('small');
        threshold.className = 'gate-limit';
        threshold.textContent = thresholds[index];
        card.append(threshold);
      });
      // Sample adequacy is checked first. With only 16 visits the remaining
      // metrics can be read, but cannot justify a release decision.
      reveal(context, cards[2]);
      if (d.n >= 200) {
        [cards[0], cards[1], cards[3]].forEach((card) => reveal(context, card, 230));
      }
      if (ran) reveal(context, s.querySelector('.signal'), d.n >= 200 ? 540 : 300);
      $('gate').onclick = () => {
        ran = true;
        draw();
      };
    }
    context.steps(
      [
        ['正常版本', '样本充足且各项指标达标，允许扩大灰度。'],
        ['性能退化', '同样的门禁下，新版延迟与异常率升高，暂停放量。'],
        ['样本不足', '指标看似正常，但只有 16 个样本，应继续观察。'],
      ],
      (i) => {
        mode = i;
        ran = true;
        draw();
      },
    );
  }
  function closing(root, context) {
    let previous = null;
    const stages = [
      ['理解', 'URL → 像素'],
      ['度量', 'LCP / INP / 业务'],
      ['排查', '真实场景与证据'],
      ['验证', '复测和收益'],
      ['预防', '预算 / 灰度 / 回滚'],
    ];
    const details = [
      '跟踪文档、资源请求与渲染的先后关系。',
      '同时观察浏览器指标和订单业务就绪时间。',
      '用瀑布图和主线程记录定位真正的等待。',
      '在相同场景下复测用户操作和关键耗时。',
      '用预算、分组监控和灰度决策持续验证。',
    ];
    context.steps(
      stages.map(([title], i) => [title, details[i]]),
      (i) => {
        root.innerHTML =
          pipeline(stages, i) +
          note(details[i]) +
          tiles([
            ['01', '接口快 ≠ 页面快'],
            ['02', '开始得晚 ≠ 执行慢'],
            ['03', '单次优化 ≠ 持续保障'],
            ['04', '功能通过 ≠ 安全上线'],
          ]) +
          actions([['restart', '重新开始课程']]);
        root.querySelector('#restart').onclick = context.restart;
        const nodes = root.querySelectorAll('.pipeline li');
        const active = nodes[i];
        const marker = document.createElement('i');
        marker.className = 'loop-marker';
        marker.setAttribute('aria-hidden', 'true');
        active.append(marker);
        const from = nodes[previous === null || previous === i ? Math.max(0, i - 1) : previous];
        const dx = from.offsetLeft - active.offsetLeft + (from.offsetWidth - active.offsetWidth) / 2;
        const dy = from.offsetTop - active.offsetTop + from.offsetHeight - active.offsetHeight;
        context.animate(marker, [
          { transform: `translate(${dx}px, ${dy}px) scaleX(.35)` },
          { transform: 'translate(0, 0) scaleX(1)' },
        ]);
        previous = i;
      },
    );
  }

  return { rum, chunk, budget, release, closing };
})();
