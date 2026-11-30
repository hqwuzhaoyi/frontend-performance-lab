'use strict';
const understandLessons = (() => {
  const { stat, stats, actions, note, slot, pipeline } = LabUI;
  const { C, svg, txt, rect, browser, browserPreview } = LabGraphics;
  const { requestTimeline, playbackButtons, packetPlayer } = LabPlayback;

  function typeAddress(context, text) {
    context.animate(text, [
      { clipPath: 'inset(0 97% 0 0) fill-box' },
      { clipPath: 'inset(0 0% 0 0) fill-box' },
    ], { duration: 850, easing: 'steps(24, end)' });
  }

  function animateOrderRows(root, context) {
    root.querySelectorAll('.mini-table tbody tr').forEach((row, index) => {
      context.animate(row, [
        { opacity: 0.18, transform: 'translateY(5px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 340, delay: index * 55, fill: 'backwards' });
    });
  }

  function opening(r, context) {
    context.steps(
      [
        ['按下回车', '在地址栏输入订单页 URL，浏览器开始导航。'],
        ['应用初始化', 'HTML 到达后，应用开始执行，用户还看不到订单数据。'],
        ['看到骨架', '表格已有轮廓，订单请求仍在进行。'],
        [
          '订单可用',
          '订单行出现，可以开始查询和预览。回到 HTML 刚抵达的时刻，看看浏览器如何画出这个页面。',
        ],
      ],
      (i) => {
        r.innerHTML =
          browser([0, 1, 2, 4][i]) +
          pipeline(
            [
              ['导航', 'URL'],
              ['初始化', 'HTML / JS'],
              ['取数', 'API'],
              ['就绪', '订单表格'],
            ],
            i,
          );
        if (!i) {
          const address = r.querySelector('.address');
          const url = document.createElement('span');
          url.style.display = 'inline-block';
          url.textContent = address.textContent;
          address.replaceChildren(url);
          typeAddress(context, url);
          r.insertAdjacentHTML(
            'beforeend',
            actions([['enter', '按下 Enter · 开始追踪 →']]),
          );
          r.querySelector('#enter').onclick = () => context.jump(1);
        } else if (i === 1) {
          context.animate(r.querySelector('.center strong'), [
            { opacity: 0.2 }, { opacity: 1 },
          ]);
        } else if (i === 2) {
          r.querySelectorAll('.skeleton').forEach((row, index) => {
            context.animate(row, [
              { clipPath: 'inset(0 95% 0 0)' }, { clipPath: 'inset(0)' },
            ], { duration: 370, delay: index * 45, fill: 'backwards' });
          });
        } else {
          animateOrderRows(r, context);
        }
      },
    );
  }
  const journey = [
    [
      '输入 URL',
      '浏览器解析订单页地址，准备加载文档。',
      '浏览器先检查已有缓存和连接。',
      '浏览器',
      'orders.example.com',
      '开始导航',
    ],
    [
      '找地址',
      '浏览器向 DNS 解析器查询订单站点的 IP 地址。示例中，地址在 20 ms 后返回。',
      'DNS 结果按 TTL 缓存，再次访问可能直接使用已有地址。',
      'DNS',
      '解析器',
      '→ 203.0.113.7',
    ],
    [
      '建立连接',
      '浏览器与目标地址建立安全连接，为发送请求做好准备。',
      '连接复用可以省去握手。此处演示新建连接。',
      'TLS',
      '安全连接',
      '握手完成',
    ],
    [
      '请求文档',
      '浏览器发出文档请求，由 CDN 或源站处理。',
      '文档和订单 API 可以走不同的服务链路。',
      'CDN',
      '文档服务器',
      'GET /orders',
    ],
    [
      '接收 HTML',
      '首字节抵达后，浏览器开始接收并解析 HTML。',
      '浏览器可以边接收边解析，并提前发现样式和脚本。',
      'HTML',
      '文档响应',
      '200 OK',
    ],
    [
      '请求订单',
      '应用初始化后，浏览器向业务网关请求订单数据。',
      '数据返回后仍需更新表格，才能达到业务就绪。',
      'API',
      '业务网关',
      'GET /api/orders',
    ],
  ];
  function laptop() {
    return `<g stroke="#463c32" stroke-width="2.4" stroke-linejoin="round">
    <path d="M130 230q-8 4 0 10l89 44q9 4 17 0l93-47q7-4 0-9l-89-44q-8-4-16 0Z" fill="#ded1bc"/>
    <path d="M130 224q-8 4 0 10l89 44q9 4 17 0l93-47q7-4 0-9l-89-44q-8-4-16 0Z" fill="#f4ebdb"/>
    <path d="m160 216 67 32 56-28-64-31Z" fill="#e6dfd1"/><path d="m160 216 0-61q0-4 4-6l66-29q5-2 6 3v62Z" fill="#8b8175"/>
    <path d="m166 207 0-52 64-28v52Z" fill="#fff7e8"/><path d="m172 166 50-22v9l-50 22Z" fill="#d8c9ec"/>
    <path d="m173 181 31-14m-31 22 42-19m-45 48 48-22m-40 26 49-22" stroke="#c5b8a7"/>
  </g>`;
  }
  function lifecycle(root, context) {
    let stop;
    context.steps(journey, (i) => {
      stop?.();
      const changes = [
        ['解析目标 URL'],
        ['获得服务器 IP', 'DNS 查询耗时 20 ms'],
        ['建立安全连接', '累计经过 75 ms'],
        ['服务器处理文档请求', '首字节在 165 ms 抵达'],
        ['下载文档耗时 55 ms', '文档加载累计 220 ms'],
        ['开始业务 API 请求', '等待订单数据'],
      ];
      context.reading({
        take: journey[i][2],
        goals: [
          '跟踪域名到 IP 地址的解析过程',
          '识别连接建立和请求等待的耗时',
          '区分文档加载与订单业务就绪',
        ],
        changes: changes[i],
      });
      const phase = journey[i];
      const times = [
        [0, 0, 0, 0],
        [20, 0, 0, 0],
        [20, 55, 0, 0],
        [20, 55, 90, 0],
        [20, 55, 90, 55],
        [20, 55, 90, 55],
      ][i];
      const color = [
        '#e9d8af',
        '#f0ce8d',
        '#c7d6b1',
        '#c2cfe1',
        '#cfbee1',
        '#edbf9d',
      ][i];
      const node = i
        ? `<g stroke="#463c32" stroke-width="2.5" stroke-linejoin="round"><path d="m451 108 52-27q7-3 14 0l53 27q6 3 6 10v52q0 7-7 10l-53 27q-7 3-14 0l-51-27q-7-4-7-10v-51q0-8 7-11Z" fill="${color}"/><path d="m447 113 62 30 64-31" fill="none" opacity=".38"/></g>${txt(510, 127, i === 1 ? '◎' : '◇', 28)}${txt(510, 155, phase[3], 18, 'middle', 'var(--ink)', true)}${txt(510, 176, phase[4], 14)}`
        : '';
      const capsule = (x, y, w, label) =>
        rect(x, y, w, 26, 'var(--card)', 'var(--ink)', 13) +
        txt(x + w / 2, y + 18, label, 13, 'middle', 'var(--ink)', true);
      const keyboard = Array.from({ length: 4 }, (_, row) =>
        Array.from({ length: 10 }, (_, col) => {
          const x = 171 + col * 4.9 + row * 4.8,
            y = 213 - col * 2.35 + row * 2.3;
          return rect(x, y, 4, 2, '#b5a996', 'none', 0.6);
        }).join(''),
      ).join('');
      const line = i
        ? '<path data-packet-path d="M265 180 L442 132" fill="none" stroke="#aa8963" stroke-dasharray="4 7"/><circle class="packet" r="5" fill="#da9050"/>'
        : '';
      root.innerHTML = `<div class="journey-stats">${['DNS 查询', '连接', '请求 + 服务器', '下载', '文档总计'].map((name, j) => stat(name, j === 4 ? times.reduce((a, b) => a + b, 0) + ' ms' : times[j] ? times[j] + ' ms' : '—')).join('')}</div>
      ${playbackButtons('playback')}
      ${svg(720, 370, line + laptop() + keyboard + '<g data-address>' + capsule(94, 95, 222, 'https://orders.example.com') + '</g>' + capsule(198, 310, 62, '用户') + node + (i ? capsule(441, 48, 139, phase[5]) : ''), 'scene')}
      <div class="scene-legend">🟠 请求　🟢 响应　🟡 握手　·　模拟耗时</div>`;
      if (!i) typeAddress(context, root.querySelector('[data-address] text'));
      stop = packetPlayer(root, context.signal, {
        direction: i === 4 ? 'reverse' : i === 3 ? 'normal' : 'alternate',
        color: i === 2 ? '#dbaf4a' : i === 4 ? '#78aa80' : '#da9050',
      });
    });
  }
  function render(r, context) {
    const p = [
      ['HTML Parser', '解析文档，发现 CSS / JS / 图片。'],
      ['Resource Loading', '资源下载可并行，部分资源可被提前发现。'],
      ['JS Bootstrap', '执行入口模块，初始化路由与应用。'],
      ['Data Fetching', '加载权限、字典、订单数据。'],
      ['Render / Paint', '完成关键组件更新后，页面进入可操作状态。'],
    ];
    // Start offsets and durations pace the illustration; the strip has no time axis.
    const work = [
      [['<head>', 0, 220], ['<link>', 220, 220], ['<script>', 440, 220]],
      [['CSS', 0, 360], ['JS', 0, 700], ['图片', 0, 540]],
      [['执行入口', 0, 250], ['初始化路由', 250, 250], ['挂载应用', 500, 250]],
      [['权限', 0, 300], ['字典', 0, 440], ['订单', 440, 320]],
      [['样式', 0, 180], ['布局', 180, 220], ['绘制', 400, 280]],
    ];
    const s = slot(r);
    context.steps(p, (i) => {
      const tasks = work[i];
      const strip = tasks.map(([label], j) => {
        const x = 8 + j * 180;
        return txt(x, 15, label, 12, 'start') +
          rect(x, 23, 158, 7, 'var(--line)') +
          `<rect data-work x="${x}" y="23" width="158" height="7" rx="3" fill="${C.green}"/>`;
      }).join('');
      s.innerHTML =
        pipeline(
          p.map(([name]) => [name, '']),
          i,
        ) +
        browser(i) +
        svg(540, 34, strip) +
        note(p[i][1] + ' 实际加载、解析和绘制会交叉发生。');
      s.querySelectorAll('[data-work]').forEach((bar, j) => {
        const [, delay, duration] = tasks[j];
        context.animate(bar, [
          { clipPath: 'inset(0 97% 0 0) fill-box' },
          { clipPath: 'inset(0 0% 0 0) fill-box' },
        ], { duration, delay, easing: 'linear', fill: 'backwards' });
      });
    });
  }
  const orderTasks = [
    ['Document', 0, 220, C.blue],
    ['JS Bundle', 230, 750, C.amber],
    ['CSS', 230, 420, C.purple],
    ['JS 执行', 750, 1150, C.amber],
    ['权限接口', 1150, 1500, C.green],
    ['字典接口', 1150, 1750, C.green],
    ['订单列表 API', 1750, 2050, C.green],
    ['表格渲染', 2050, 2850, C.purple],
  ];

  function order(root, context) {
    const showStage = browserPreview(root, 0);
    let previewStage = 0;
    root.insertAdjacentHTML(
      'beforeend',
      stats(['订单 API', '300 ms', 'good'], ['业务就绪', '2.85 s', 'bad']),
    );
    const timeline = slot(root);
    const player = requestTimeline(timeline, {
      tasks: orderTasks,
      duration: 3000,
      describe(time) {
        const stage = time < 220 ? 0 : time < 1150 ? 1 : time < 2850 ? 2 : 4;
        if (stage !== previewStage) {
          showStage(stage);
          previewStage = stage;
          if (stage === 4) animateOrderRows(root, context);
        }
        const active = orderTasks
          .filter(([, start, end]) => time >= start && time < end)
          .map(([label]) => label);
        return active.length
          ? '进行中 · ' + active.join('、')
          : time >= 2850
            ? '2.85 s · 表格渲染完成，可以操作订单'
            : '等待下一项资源';
      },
    });
    context.steps(
      [
        ['加载文档', '文档在 220 ms 返回，脚本和样式随后开始下载。'],
        ['执行脚本', '从 750 ms 开始执行入口脚本，权限和字典请求尚未发出。'],
        ['获取订单', '字典加载完成，订单接口在 1.75 s 发出，300 ms 后返回。'],
        ['渲染表格', '数据抵达后，表格还需 800 ms 才能操作。'],
      ],
      (i) =>
        player.segment([0, 750, 1750, 2050][i], [750, 1750, 2050, 2850][i]),
    );
    context.signal.addEventListener('abort', player.stop, { once: true });
    root.insertAdjacentHTML(
      'beforeend',
      note('教学模拟记录 · 所有订单、耗时均为虚构。'),
    );
  }

  return { opening, lifecycle, render, order };
})();
