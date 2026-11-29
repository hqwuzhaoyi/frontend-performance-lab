'use strict';
const $=id=>document.getElementById(id), groups=window.COURSE, all=groups.flatMap((g,gi)=>g.lessons.map((l,li)=>({...l,gi,li,group:g})));const C={green:'#66a48a',blue:'#7b98b9',amber:'#d3a15c',purple:'#a392c1',gray:'#a5b4ac',red:'#c5685c'};let page=0,epoch=0;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const fmt=v=>Math.round(v).toLocaleString('en-US')+' ms';const sec=v=>(v/1000).toFixed(2)+' s';const route=i=>`#/${all[i].group.id}/${all[i].li+1}`;
const stat=(label,value,cls='')=>`<div class="stat ${cls}"><span>${label}</span><b>${value}</b></div>`;const stats=(...args)=>`<div class="stats">${args.map(x=>stat(...x)).join('')}</div>`;const badge=(txt,good)=>`<span class="signal ${good?'good':'bad'}">${esc(txt)}</span>`;const actions=arr=>`<div class="actions">${arr.map(([id,name])=>`<button type="button" class="action" id="${id}">${name}</button>`).join('')}</div>`;const code=s=>`<pre class="code"><code>${esc(s)}</code></pre>`;const legend=items=>`<div class="legend">${items.map(([n,c])=>`<span><i class="swatch" style="background:${c}"></i>${n}</span>`).join('')}</div>`;const note=s=>`<div class="detail">${s}</div>`;const svg=(w,h,contents,cls='diagram')=>`<svg class="${cls}" viewBox="0 0 ${w} ${h}" role="img" xmlns="http://www.w3.org/2000/svg">${contents}</svg>`;const txt=(x,y,s,size=12,anchor='middle',color='var(--ink)',bold=false)=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-family="sans-serif" text-anchor="${anchor}" font-weight="${bold?'650':'400'}">${esc(s)}</text>`;const rect=(x,y,w,h,fill,stroke='none',r=5,opacity=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" opacity="${opacity}"/>`;const path=(d,color='var(--line)',width=1.5,dash='')=>`<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" ${dash?'class="flow-dash"':''} stroke-linecap="round" stroke-linejoin="round"/>`;
function switcher(root,labels,fn,initial=0){const s=document.createElement('div');s.className='switch';s.setAttribute('role','group');labels.forEach((l,i)=>{const b=document.createElement('button');b.type='button';b.textContent=l;b.onclick=()=>select(i);s.append(b)});root.prepend(s);function select(i){[...s.children].forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-pressed',String(i===j))});fn(i)}select(initial);return select}
function steps(root, items, draw) {
  sequence = items;
  step = Math.min(step, items.length - 1);
  draw(step);
}
function slot(root){const el=document.createElement('div');el.className='stack';root.append(el);return el}
function iso(x,y,label,sub,kind,active=false){const top=active?'#c3e7ce':'#e3ece4',front=active?'#8dbda4':'#b2c5b8',side=active?'#619a80':'#91aa9b',line=active?'#367c60':'#a0b1a5';let obj='';if(kind==='browser'){obj=rect(x-30,y-53,60,39,'#f8fbf7',line,3)+rect(x-26,y-49,52,6,front)+rect(x-26,y-40,18,20,top)+path(`M${x-4} ${y-38}h24m-24 6h19m-19 6h22`,line,2)+path(`M${x} ${y-14}v7m-12 0h24`,line,2)}else if(kind==='db'){obj=`<ellipse cx="${x}" cy="${y-42}" rx="25" ry="10" fill="${top}" stroke="${line}"/><path d="M${x-25} ${y-42}v26q25 19 50 0v-26" fill="${front}" stroke="${line}"/><ellipse cx="${x}" cy="${y-42}" rx="25" ry="10" fill="${top}" stroke="${line}"/>${path(`M${x-25} ${y-29}q25 19 50 0`,line)}`}else if(kind==='doc'){obj=rect(x-23,y-54,46,46,'#f8fbf7',line,3)+path(`M${x-15} ${y-41}h30m-30 8h24m-24 8h28m-28 8h18`,line,2)}else if(kind==='dns'){obj=`<circle cx="${x}" cy="${y-33}" r="22" fill="${top}" stroke="${line}"/>${path(`M${x-21} ${y-33}h42m-21 -22q-16 22 0 44m0 -44q16 22 0 44m-19 -33h38m-38 22h38`,line)}`}else{for(let j=0;j<2;j++){let q=y-17-j*14;obj+=`<path d="M${x-30} ${q}l30 -17 30 17-30 17Z" fill="${top}" stroke="${line}"/><path d="M${x-30} ${q}v8l30 17v-8Z" fill="${front}" stroke="${line}"/><path d="M${x+30} ${q}v8l-30 17v-8Z" fill="${side}" stroke="${line}"/>`}}
return `<g><path d="M${x-49} ${y}l49 -27 49 27-49 27Z" fill="${top}" stroke="${line}"/><path d="M${x-49} ${y}v10l49 27v-10Z" fill="${front}" stroke="${line}"/><path d="M${x+49} ${y}v10l-49 27v-10Z" fill="${side}" stroke="${line}"/>${obj}${active?`<circle cx="${x+38}" cy="${y-35}" r="5" fill="${C.green}"/>`:''}${txt(x,y+54,label,13,'middle','var(--ink)',true)}${txt(x,y+69,sub,10,'middle','var(--muted)')}</g>`}
function browser(stage=4){const header='<div class="browser-top"><i></i><i></i><i></i><span class="address">🔒 orders.example.com/orders</span></div>';let body=stage===0?'<div class="center"><div><span class="spinner"></span><p>正在访问订单管理系统…</p></div></div>':stage===1?'<div class="center"><div><strong>运输管理平台</strong><p>应用正在初始化…</p></div></div>':`<div class="browser-body"><div class="mini-side">工作台<b>订单管理</b>运单管理<br>车辆管理<br>数据统计</div><div class="mini-content"><h3>订单列表</h3><div class="searchline"><span class="fake-input">订单编号</span><span class="fake-input">运输状态 ▾</span><span class="fake-btn">查询</span></div>${stage<4?Array.from({length:6},(_,i)=>`<span class="skeleton" style="width:${100-i%3*9}%"></span>`).join(''):`<table class="mini-table"><thead><tr><th>订单号</th><th>运输线路</th><th>状态</th><th>回单</th></tr></thead><tbody>${[['OD001','南京—上海','运输中'],['OD002','杭州—苏州','已完成'],['OD003','上海—合肥','待发货'],['OD004','南京—北京','运输中'],['OD005','武汉—长沙','已完成']].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td style="color:var(--green)">PDF ↗</td></tr>`).join('')}</tbody></table><div class="caption" style="text-align:right;margin-top:7px">共 1280 条 · ‹ 1 2 3 ›</div>`}</div></div>`;return `<div class="browser">${header}${body}</div>`}
function waterfall(tasks,max=3000,marker=null){const x=118,w=480,h=40+tasks.length*30;let g='';for(let i=0;i<=5;i++){const p=x+i*w/5;g+=path(`M${p} 23V${h-15}`,'var(--line)',1)+txt(p,15,Math.round(i*max/5)+'ms',9,'middle','var(--muted)')}tasks.forEach((t,i)=>{let y=28+i*30;g+=txt(3,y+14,t[0],12,'start')+rect(x+t[1]/max*w,y,Math.max(3,(t[2]-t[1])/max*w),18,t[3], 'none',3);if((t[2]-t[1])/max*w>43)g+=txt(x+(t[1]+t[2])/2/max*w,y+13,(t[2]-t[1])+'',10,'middle','#fff',true)});if(marker){const xx=x+marker/max*w;g+=`<path d="M${xx} 23V${h-10}" stroke="${C.green}" stroke-width="2" stroke-dasharray="4 3"/>`+txt(xx,h+2,marker+' ms',11,'end',C.green,true)}return svg(610,h+10,g)}
const orderTasks=[['Document',0,220,C.blue],['JS Bundle',230,750,C.amber],['CSS',230,420,C.purple],['JS 执行',750,1150,C.amber],['权限接口',1150,1500,C.green],['字典接口',1150,1750,C.green],['订单列表 API',1750,2050,C.green],['表格渲染',2050,2850,C.purple]];
function stackBar(values,colors=C){const sum=values.reduce((a,b)=>a+b,0);return `<div class="bar">${values.map((v,i)=>`<div style="width:${sum?v/sum*100:0}%;background:${Array.isArray(colors)?colors[i]:[C.blue,C.amber,C.green,C.purple][i]}">${sum&&v/sum>.13?`<b>${v}</b>`:''}</div>`).join('')}</div>`}
function rowbar(label,v,max,c=C.green,suffix=' ms'){return `<div class="chart-row"><div><span>${label}</span><b>${v}${suffix}</b></div><div class="bar" style="height:20px"><div style="background:${c};width:${Math.min(100,v/max*100)}%"></div></div></div>`}
function sliders(root,labels,values,max,fn){const controls=document.createElement('div');controls.className='stack';root.append(controls);labels.forEach((label,i)=>{const row=document.createElement('label');row.className='slider-row';row.innerHTML=`<span>${label}</span><input type="range" min="0" max="${max[i]}" step="50" value="${values[i]}"><b>${values[i]} ms</b>`;const input=row.querySelector('input'),out=row.querySelector('b');input.oninput=()=>{values[i]=+input.value;out.textContent=fmt(values[i]);fn(values)};controls.append(row)});return next=>{next.forEach((v,i)=>{values[i]=v;const row=controls.children[i];row.querySelector('input').value=v;row.querySelector('b').textContent=fmt(v)});fn(values)}}
const V={};
V.opening=r=>{const s=slot(r);s.innerHTML=browser(0)+`<div class="center" style="min-height:95px"><strong>What happens after Enter?</strong></div>`;r.insertAdjacentHTML('beforeend',actions([['enter','按下 Enter · 开始追踪 →']]));$('enter').onclick=()=>go(page+1)};
const journey = [
  ['输入 URL', '浏览器解析订单页地址，准备加载文档。', '浏览器先检查已有缓存和连接。', '浏览器', 'orders.example.com', '开始导航'],
  ['找地址', '浏览器向 DNS 解析器查询订单站点的 IP 地址。示例中，地址在 20 ms 后返回。', 'DNS 结果按 TTL 缓存，再次访问可能直接使用已有地址。', 'DNS', '解析器', '→ 203.0.113.7'],
  ['建立连接', '浏览器与目标地址建立安全连接，为发送请求做好准备。', '连接复用可以省去握手。此处演示新建连接。', 'TLS', '安全连接', '握手完成'],
  ['请求文档', '浏览器发出文档请求，由 CDN 或源站处理。', '文档和订单 API 可以走不同的服务链路。', 'CDN', '文档服务器', 'GET /orders'],
  ['接收 HTML', '首字节抵达后，浏览器开始接收并解析 HTML。', '浏览器可以边接收边解析，并提前发现样式和脚本。', 'HTML', '文档响应', '200 OK'],
  ['请求订单', '应用初始化后，浏览器向业务网关请求订单数据。', '数据返回后仍需更新表格，才能达到业务就绪。', 'API', '业务网关', 'GET /api/orders']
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
V.lifecycle = root => {
  steps(root, journey, i => {
    const phase = journey[i];
    const times = [[0,0,0,0],[20,0,0,0],[20,55,0,0],[20,55,90,0],[20,55,90,55],[20,55,90,55]][i];
    const color = ['#e9d8af','#f0ce8d','#c7d6b1','#c2cfe1','#cfbee1','#edbf9d'][i];
    const node = i ? `<g stroke="#463c32" stroke-width="2.5" stroke-linejoin="round"><path d="m451 108 52-27q7-3 14 0l53 27q6 3 6 10v52q0 7-7 10l-53 27q-7 3-14 0l-51-27q-7-4-7-10v-51q0-8 7-11Z" fill="${color}"/><path d="m447 113 62 30 64-31" fill="none" opacity=".38"/></g>${txt(510,127,i===1?'◎':'◇',28)}${txt(510,155,phase[3],18,'middle','var(--ink)',true)}${txt(510,176,phase[4],14)}` : '';
    const capsule = (x,y,w,label) => rect(x,y,w,26,'var(--card)','var(--ink)',13)+txt(x+w/2,y+18,label,13,'middle','var(--ink)',true);
    const keyboard = Array.from({length:4},(_,row)=>Array.from({length:10},(_,col)=>{const x=171+col*4.9+row*4.8,y=213-col*2.35+row*2.3;return rect(x,y,4,2,'#b5a996','none',0.6)}).join('')).join('');
    const line = i ? '<path id="packet-path" d="M265 180 L442 132" fill="none" stroke="#aa8963" stroke-dasharray="4 7"/><circle class="packet" r="5" fill="#da9050"/>' : '';
    root.innerHTML = `<div class="journey-stats">${['DNS 查询','连接','请求 + 服务器','下载','文档总计'].map((name,j)=>stat(name,j===4?times.reduce((a,b)=>a+b,0)+' ms':times[j]?times[j]+' ms':'—')).join('')}</div>
      <div class="playback"><button id="replay">↻ 重播</button><button id="pause" aria-pressed="false">Ⅱ 暂停</button></div>
      ${svg(720,370,line+laptop()+keyboard+capsule(94,95,222,'https://orders.example.com')+capsule(198,310,62,'用户')+node+(i?capsule(441,48,139,phase[5]):''),'scene')}
      <div class="scene-legend">🟠 请求　🟢 响应　🟡 握手　·　模拟耗时</div>`;
    const packet=root.querySelector('.packet');
    const animation=packet?.animate([{offsetDistance:'0%'},{offsetDistance:'100%'}],{duration:1600,iterations:Infinity,direction:'alternate',easing:'ease-in-out'});
    const pause=$('pause');
    pause.disabled=!animation; $('replay').disabled=!animation;
    function setPaused(value){ if(value) animation.pause(); else animation.play(); pause.textContent=value?'▷ 播放':'Ⅱ 暂停';pause.setAttribute('aria-pressed',String(value)); }
    if(animation){pause.onclick=()=>setPaused(animation.playState==='running');$('replay').onclick=()=>{animation.currentTime=0;setPaused(false)};}
  });
};
V.render=r=>{const p=[['HTML Parser','解析文档，发现 CSS / JS / 图片。'],['Resource Loading','资源下载可并行，部分资源可被提前发现。'],['JS Bootstrap','执行入口模块，初始化路由与应用。'],['Data Fetching','加载权限、字典、订单数据。'],['Render / Paint','完成关键组件更新后，页面进入可操作状态。']];let s=slot(r);steps(r,p,i=>{const g=p.map((a,j)=>{const x=5+j*120;return rect(x,7,111,35,j===i?'var(--bright)':'var(--soft)',j===i?'var(--green)':'var(--line)',5)+txt(x+55.5,28,a[0],10,'middle','var(--ink)',j===i)+(j<4?path(`M${x+111} 24h9`,'var(--green)'): '')}).join('');s.innerHTML=svg(600,50,g)+browser(i)+`<strong>${p[i][0]}</strong>${note(p[i][1]+' 实际加载、解析和绘制会交叉发生。')}`})};
V.order=r=>{r.innerHTML=browser(4)+stats(['订单 API','300 ms','good'],['业务就绪','2.85 s','bad'])+waterfall(orderTasks,3000,2850)+note('教学模拟记录 · 所有订单、耗时均为虚构。')};
V.milestones=r=>{const p=[['Navigation','开始导航',0],['TTFB','收到首字节',200],['FCP','首次内容绘制',650],['LCP','最大内容候选呈现',1600],['Business Ready','业务可操作',2850]];const s=slot(r);steps(r,p,i=>{let g=path('M25 48H575','var(--line)',3);p.forEach((n,j)=>{let x=25+n[2]/2850*550;g+=`<circle cx="${x}" cy="48" r="${j===i?7:4}" fill="${j<=i?C.green:C.gray}"/>`+txt(x,j%2?79:25,n[0],10,j===0?'start':j===4?'end':'middle',j===i?'var(--green)':'var(--muted)',j===i)});s.innerHTML=svg(600,90,g)+browser(i===0?0:i===1?0:i===2?1:i===3?3:4)+stats([p[i][0],fmt(p[i][2])],['里程碑',i+1+' / 5'])+note(p[i][1]+'。示意数据；LCP 不一定先于 Business Ready。')})};
V.vitals=r=>{r.innerHTML='<div class="metric-grid">'+[['LCP','≤ 2.5 s','加载性能'],['INP','≤ 200 ms','交互响应'],['CLS','≤ 0.1','布局稳定性']].map(([a,b,c])=>`<div class="metric"><b>${a}</b><em>${b}</em><span>${c}</span></div>`).join('')+'</div><div class="stack" id="vital-visual"></div>';let s=$('vital-visual');switcher(s,['LCP','INP','CLS','业务就绪'],i=>{let old=s.querySelector('.vital-body');if(old)old.remove();const div=document.createElement('div');div.className='vital-body stack';div.innerHTML=[browser(3)+note('最大符合条件的内容元素呈现。图片/文本等可能成为候选。'),svg(600,110,rect(15,30,235,34,C.amber)+rect(251,30,135,34,C.green)+rect(387,30,180,34,C.purple)+txt(132,51,'输入延迟',13,'middle','#fff')+txt(318,51,'处理耗时',13,'middle','#fff')+txt(477,51,'呈现延迟',13,'middle','#fff')+txt(15,90,'Input',12,'start')+txt(567,90,'Next Paint',12,'end'))+note('示意一次交互；INP 基于整个页面生命周期内的交互。'),svg(600,180,rect(15,10,270,150,'var(--soft)','var(--line)')+rect(315,10,270,150,'var(--soft)','var(--line)')+rect(30,30,240,40,C.gray)+rect(30,80,240,50,C.green)+rect(330,30,240,76,C.amber)+rect(330,115,240,35,C.green)+txt(150,175,'原布局',11)+txt(450,175,'意外布局偏移',11))+note('布局偏移度量不带时间单位；关注意外移动，而非正常交互预期。'),browser(4)+note('自定义业务里程碑：订单数据、权限和核心操作均已可用。')][i];s.append(div)})};
V.lcp=r=>{let v=[600,1100,350,750];const labels=['TTFB','资源加载延迟','资源加载时长','元素渲染延迟'],colors=[C.blue,C.amber,C.green,C.purple],s=slot(r);function update(){const t=v.reduce((a,b)=>a+b,0);s.innerHTML=stats(['LCP（模拟）',sec(t),t<=2500?'good':'bad'],['主要瓶颈',labels[v.indexOf(Math.max(...v))]])+stackBar(v,colors)+legend(labels.map((l,i)=>[l,colors[i]]))}const set=sliders(r,labels,v,[3000,3000,3000,3000],update);r.insertAdjacentHTML('beforeend',actions([['lcp-compress','压缩图片'],['lcp-priority','提前发现图片'],['lcp-render','解除渲染阻塞'],['lcp-reset','重置']]));$('lcp-compress').onclick=()=>set([v[0],v[1],150,v[3]]);$('lcp-priority').onclick=()=>set([v[0],100,v[2],v[3]]);$('lcp-render').onclick=()=>set([v[0],v[1],v[2],100]);$('lcp-reset').onclick=()=>set([600,1100,350,750]);r.insertAdjacentHTML('beforeend',note('四段加总；图片型 LCP 教学模拟。真实优化会改变依赖关系，收益不保证独立。'));update()};
V.business=r=>{r.innerHTML=browser(4)+code(`performance.mark('orders:start');\n// 权限、核心数据和交互均已就绪\nperformance.mark('orders:ready');\nperformance.measure(\n  'orders:business-ready',\n  'orders:start', 'orders:ready'\n);`)+`<div class="labbox"><p>真实 User Timing：模拟请求完成后记录业务就绪标记。</p><div class="actions"><button class="action" id="markrun">运行打点实验</button></div><div class="lablog" id="marklog" role="status"></div></div>`;$('markrun').onclick=async()=>{const ep=epoch,b=$('markrun'),log=$('marklog');b.disabled=true;performance.clearMarks('orders:start');performance.clearMarks('orders:ready');performance.clearMeasures('orders:business-ready');performance.mark('orders:start');log.textContent='模拟加载权限和订单…';await new Promise(resolve=>setTimeout(resolve,550));performance.mark('orders:ready');const m=performance.measure('orders:business-ready','orders:start','orders:ready');if(ep===epoch){log.textContent='orders:business-ready = '+m.duration.toFixed(1)+' ms（本机真实测量，业务请求为定时器模拟）';b.disabled=false}}};
// One simulated second takes three seconds on screen so the request handoffs are visible.
function simulationPlayer(controls, duration, draw, previous) {
  const clock = {ms: 0};
  const slider = controls.querySelector('input');
  const output = controls.querySelector('output');
  const pause = controls.querySelector('#pause');
  const timeline = gsap.timeline({paused: true, onUpdate: paint, onComplete: updateButton});
  timeline.to(clock, {ms: duration, duration: duration * 3 / 1000, ease: 'none'});
  slider.max = duration;

  function paint() {
    const time = Math.round(clock.ms);
    slider.value = time;
    slider.setAttribute('aria-valuetext', fmt(time));
    output.textContent = sec(time);
    draw(time);
  }
  function updateButton() {
    pause.textContent = timeline.progress() === 1 ? '↻ 再播放' : timeline.paused() ? '▷ 播放' : 'Ⅱ 暂停';
  }
  function replay() {
    timeline.restart();
    paint();
    updateButton();
  }
  pause.onclick = () => {
    if (timeline.progress() === 1) return replay();
    timeline.paused(!timeline.paused());
    updateButton();
  };
  controls.querySelector('#replay').onclick = replay;
  slider.oninput = () => {
    timeline.pause().progress(Number(slider.value) / duration);
    paint();
    updateButton();
  };
  if (previous) {
    timeline.progress(previous.progress);
    if (previous.playing) timeline.play();
  } else if (matchMedia('(prefers-reduced-motion: reduce)').matches) timeline.progress(1);
  else timeline.play();
  paint();
  updateButton();
  return {
    snapshot: () => ({progress: timeline.progress(), playing: timeline.isActive()}),
    stop: () => timeline.kill()
  };
}

V.waterfall = root => {
  const duration = 2000;
  const area = slot(root);
  let player;
  releaseScene = () => player?.stop();

  switcher(root, ['原始串行', '移除无效依赖'], parallel => {
    const previous = player?.snapshot();
    player?.stop();
    const start = parallel ? 1000 : 1500;
    const end = start + 300;
    const tasks = [
      ['应用初始化', 0, 400, C.blue],
      ['用户信息', 400, 700, C.green],
      ['权限查询', 700, 1000, C.green],
      ['字典查询', 1000, 1500, C.purple],
      ['订单列表', start, end, C.green]
    ];
    const rows = tasks.map(([name, from, to, color], i) => {
      const wait = !parallel && i === 4 ? '<span class="wf-wait">等待字典</span>' : '';
      return `<div class="wf-row"><b>${name}</b><div class="wf-lane">${wait}<span class="wf-span" style="left:${from / duration * 100}%;width:${(to - from) / duration * 100}%;--fill:${color}"><i></i></span></div><small>${to-from} ms</small></div>`;
    }).join('');
    const example = parallel
      ? 'await loadPermissions();\nconst dictionary = loadDictionary();\nconst orders = await loadOrders();'
      : 'await loadPermissions();\nawait loadDictionary();\nconst orders = await loadOrders();';
    area.innerHTML = stats(['订单 API 耗时', '300 ms'], ['订单数据返回', sec(end)], ['提前返回', parallel ? '500 ms' : '—']) +
      `<section class="wf-chart" aria-label="模拟请求瀑布图">
        <div class="wf-axis"><span>0</span><span>0.5</span><span>1.0</span><span>1.5</span><span>2 s</span></div>
        <div class="wf-rows">${rows}<div class="wf-overlay"><i class="wf-head"></i></div></div>
      </section>
      <div class="wf-controls"><button id="pause"></button><button id="replay">↻ 重播</button><input type="range" min="0" step="10" aria-label="模拟时间"><output></output></div>
      <p class="wf-status"></p>` + code(example) +
      note('模拟耗时。两个方案都要先完成权限查询。订单返回后，界面若仍需字典才能呈现，应另行测量业务就绪时间。');
    const bars = [...area.querySelectorAll('.wf-span i')];
    const head = area.querySelector('.wf-head');
    const status = area.querySelector('.wf-status');
    player = simulationPlayer(area.querySelector('.wf-controls'), duration, time => {
      head.style.left = time / duration * 100 + '%';
      bars.forEach((bar, i) => {
        const [, from, to] = tasks[i];
        bar.style.transform = 'scaleX(' + Math.max(0, Math.min(1, (time-from)/(to-from))) + ')';
      });
      let message;
      if (time < 1000) message = time < 400 ? '应用正在初始化' : time < 700 ? '正在获取用户信息' : '正在查询权限';
      else if (time < start) message = '权限已就绪，订单仍在等待字典';
      else if (time < end) message = parallel ? '权限已就绪，字典和订单正在并行请求' : '字典已返回，订单请求开始执行';
      else message = '订单数据已于 ' + sec(end) + ' 返回' + (parallel && time < 1500 ? '，字典仍在加载' : '');
      if (status.textContent !== message) status.textContent = message;
    }, previous);
  });
};
V.loading=r=>{r.innerHTML=svg(600,135,txt(5,14,'Network',12,'start')+rect(5,23,132,26,C.green)+txt(71,40,'API 300ms',12,'middle','#fff')+path('M137 17V116',C.green,2)+txt(5,66,'Main Thread',12,'start')+rect(137,75,170,28,C.amber)+rect(309,75,155,28,'#c69050')+rect(466,75,128,28,C.purple)+txt(222,93,'数据处理',12,'middle','#fff')+txt(387,93,'组件渲染',12,'middle','#fff')+txt(530,93,'Layout',12,'middle','#fff')+txt(365,123,'接口完成，主线程仍在工作',11,'middle','var(--muted)'))+`<div class="labbox"><p>真实实验：打开 Chrome DevTools → Performance，开始录制，再运行实验。点击「测试响应」观察 UI 响应。CPU 工作总预算约 600 ms，切片主动让出主线程。</p><div class="actions"><button class="action" id="block">同步 Long Task</button><button class="action" id="yield">拆分为短任务</button><button class="iconbtn" id="ping">测试响应</button></div><div class="lablog" id="tasklog" role="status">准备就绪 · 只在点击时执行</div></div>`;let running=false,pings=0;const ep=epoch;function burn(ms){const start=performance.now();let a=0;while(performance.now()-start<ms){a+=Math.sqrt(a+1)%97}return a}async function run(split){if(running)return;running=true;const b=$('block'),y=$('yield'),log=$('tasklog');b.disabled=y.disabled=true;log.textContent='正在执行…';await new Promise(requestAnimationFrame);await new Promise(z=>setTimeout(z,20));if(ep!==epoch)return;const start=performance.now(),name=split?'split-task':'long-task';performance.mark(name+':start');if(split){for(let i=0;i<20;i++){if(ep!==epoch)return;burn(30);await new Promise(z=>setTimeout(z,0))}}else burn(600);performance.mark(name+':end');performance.measure(name,name+':start',name+':end');if(ep===epoch){log.textContent=`${name}: ${(performance.now()-start).toFixed(1)} ms · 请在 Performance 面板检查任务与渲染机会`;b.disabled=y.disabled=false;running=false}}$('block').onclick=()=>run(false);$('yield').onclick=()=>run(true);$('ping').onclick=()=>{pings++;$('tasklog').textContent='测试响应 #'+pings+' @ '+performance.now().toFixed(1)+' ms'}};
V.inp=r=>{let v=[550,250,150];const labels=['输入延迟','事件处理','呈现延迟'],s=slot(r);function update(){const t=v.reduce((a,b)=>a+b,0),x=12,w=576;let at=x;let g=txt(x,16,'用户输入',11,'start');v.forEach((n,i)=>{let ww=t?n/t*w:0;g+=rect(at,30,Math.max(0,ww-2),40,[C.amber,C.green,C.purple][i]);if(ww>65)g+=txt(at+ww/2,54,labels[i],12,'middle','#fff');at+=ww});g+=path(`M${x} 78v8H${x+w}v-8`,'var(--muted)')+txt(x+w,101,'下一帧呈现',11,'end');s.innerHTML=stats(['单次交互延迟',fmt(t),t<=200?'good':'bad'],['最耗时阶段',labels[v.indexOf(Math.max(...v))]])+svg(600,110,g)+legend(labels.map((l,i)=>[l,[C.amber,C.green,C.purple][i]]))}let set=sliders(r,labels,v,[2000,1500,1500],update);r.insertAdjacentHTML('beforeend',actions([['inp-yield','减少输入排队'],['inp-work','减少处理工作'],['inp-render','减少呈现延迟'],['inp-reset','重置']]));$('inp-yield').onclick=()=>set([50,v[1],v[2]]);$('inp-work').onclick=()=>set([v[0],50,v[2]]);$('inp-render').onclick=()=>set([v[0],v[1],50]);$('inp-reset').onclick=()=>set([550,250,150]);r.insertAdjacentHTML('beforeend',note('单次交互延迟模型，不是整个页面的 INP 测量。'));update()};
V.pdf=r=>{let mode=0,opened=false;const s=slot(r);function draw(){const eager=mode===0,load=eager||opened;let g=rect(230,5,140,37,'var(--soft)','var(--line)')+txt(300,28,'App Entry',13,'middle','var(--ink)',true)+path('M300 42V63H150V80 M300 63H450V80',load?C.green:'var(--line)',2)+rect(65,80,170,54,'var(--bright)','var(--green)')+txt(150,102,'OrderList',14,'middle','var(--ink)',true)+txt(150,119,'React / Table',11,'middle','var(--muted)')+rect(365,80,170,54,load?'#dfc296':'var(--soft)',load?C.amber:'var(--line)')+txt(450,102,'PDFPreview',14,'middle','var(--ink)',true)+txt(450,119,eager?'static import':'dynamic import()',10,'middle','var(--muted)')+path('M450 134V160',load?C.amber:'var(--line)',2,load?'dash':'')+rect(365,160,170,52,load?'#dfc296':'var(--soft)',load?C.amber:'var(--line)')+txt(450,182,'pdfjs-dist',13,'middle','var(--ink)',true)+txt(450,199,load?'已进入加载链路':'尚未请求',11,'middle','var(--muted)')+path('M450 212V238',opened?C.amber:'var(--line)',2,opened?'dash':'')+rect(365,238,170,40,opened?'#dfc296':'var(--soft)',opened?C.amber:'var(--line)')+txt(450,263,'PDF Worker',12)+txt(150,158,'首屏核心业务',12,'middle','var(--green)',true);s.innerHTML=stats(['首屏 JS（模拟）',eager?'2.5 MB':'0.5 MB',eager?'bad':'good'],['PDF 模块',load?'已加载':'未加载',load?'':'good'])+`<div class="grid-bg">${svg(600,290,g)}</div>`+actions([['pdfopen',opened?'重置预览':'点击 PDF 预览']])+code(eager?`import PDFPreview from './PDFPreview';\n// 即使 visible 为 false，静态依赖仍可能加载\n{visible && <PDFPreview />}`:`const PDFPreview = React.lazy(\n  () => import('./PDFPreview')\n);\n{visible && (\n  <Suspense fallback={<Loading />}>\n    <PDFPreview />\n  </Suspense>\n)}`)+note(opened?'模拟用户点击：预览模块已加载，Worker 在初始化预览时请求；真实时机依配置而定。':'教学模拟依赖图与示例体积，未引入实际 PDF.js；通过 Network 和 Bundle Analyzer 验证真实项目。');$('pdfopen').onclick=()=>{opened=!opened;draw()}}switcher(r,['静态引入','按需加载'],i=>{mode=i;opened=false;draw()})};
V.tradeoff=r=>{const s=slot(r);switcher(r,['静态引入','点击后加载','空闲时预加载'],i=>{let a=[[3200,200],[1500,1700],[1500,350]][i];s.innerHTML=browser(4)+stats(['业务就绪',sec(a[0]),i?'good':'bad'],['首次预览',fmt(a[1]),i===1?'bad':'good'])+rowbar('核心订单页面',a[0],3500,C.green)+rowbar('首次 PDF 预览',a[1],3500,C.amber)+note(i===0?'低频依赖进入首屏，所有访问承担成本。':i===1?'仅点击用户承担等待。':'假设预加载在点击前成功完成；未命中仍可能等待。')+note('模拟值。实际收益与点击时机、带宽竞争、CPU、缓存有关。')})};
V.rum=r=>{let vers=1,device=0;const s=slot(r);function draw(){const v=[[2300,1250],[3100,1450]][vers][device];const sample=device===0?1420:920;s.innerHTML=stats(['业务就绪 P75',sec(v),v>2500?'bad':'good'],['样本量',sample.toLocaleString()])+rowbar('P50',Math.round(v*.63),5000,C.blue)+rowbar('P75',v,5000,v>2500?C.amber:C.green)+rowbar('P95',Math.round(v*1.48),5000,C.purple)+`<div class="tiles"><div class="tile"><b>版本</b><span>V1.${vers} · orders</span></div><div class="tile"><b>设备</b><span>${device?'高性能桌面':'普通笔记本'}</span></div></div>`+note('虚构 RUM 分组数据。P75 是组内分位数，不可直接平均为全局 P75。')}switcher(r,['V1.0 基线','V1.1 新版'],i=>{vers=i;draw()},1);const holder=document.createElement('div');r.insertBefore(holder,s);switcher(holder,['普通笔记本','高性能桌面'],i=>{device=i;draw()})};
V.chunk=r=>{let deployed=false,keep=false;const s=slot(r);function draw(){let ok=!deployed||keep;const g=iso(130,100,'Browser','旧版 V1 会话','browser',true)+iso(470,100,'CDN','资源版本仓库','server',true)+path('M185 100H415',ok?C.green:C.red,2,'dash')+txt(300,82,'GET preview.a12.js',12,'middle','var(--muted)')+txt(300,185,ok?'200 OK':'404 ChunkLoadError',17,'middle',ok?C.green:C.red,true);s.innerHTML=`<div class="grid-bg">${svg(600,205,g)}</div><div class="tiles"><div class="tile"><b>浏览器会话</b><span>V1 · 未刷新</span></div><div class="tile"><b>CDN</b><span>${!deployed?'V1 资源':keep?'V1 + V2 资源':'仅 V2 资源'}</span></div></div>`+badge(ok?'资源可用':'模拟加载失败',ok)+actions([['deploy',deployed?'重置为 V1':'发布 V2'],['retain',keep?'不保留旧资源':'保留旧资源']])+note('模拟旧会话发起路由懒加载请求。线上还需处理缓存、API 兼容和异常恢复。');$('deploy').onclick=()=>{deployed=!deployed;draw()};$('retain').onclick=()=>{keep=!keep;draw()}}draw()};
V.budget=r=>{let lazy=false,budget=800,ran=false;const s=slot(r);function draw(){const size=lazy?500:2500,ok=size<=budget;s.innerHTML=stats(['首屏 JS',size+' KB',ok?'good':'bad'],['预算',budget+' KB'])+rowbar('基线',500,2500,C.green,' KB')+rowbar('新版本',size,2500,ok?C.green:C.amber,' KB')+`<div class="labbox"><p>预算单位：模拟未压缩首屏 JS 大小</p><label class="slider-row"><span>最大允许体积</span><input id="budgetinput" type="range" min="500" max="3000" step="100" value="${budget}"><b id="budgetval">${budget} KB</b></label></div>`+actions([['ci','运行 CI 预算检查']])+ (ran?badge(ok?'PASS · 允许进入下一阶段':'FAIL · 阻断发布，检查新增依赖',ok):note('尚未执行 CI 检查。'));$('budgetinput').oninput=e=>{budget=+e.target.value;$('budgetval').textContent=budget+' KB';};$('budgetinput').onchange=()=>{ran=false;draw()};$('ci').onclick=()=>{ran=true;draw()}}switcher(r,['PDF 静态引入','PDF 按需加载'],i=>{lazy=!!i;ran=false;draw()})};
V.release=r=>{let mode=0,ran=false;const s=slot(r);const data=[{p:2200,e:.2,n:1200,success:99.7},{p:3400,e:1.8,n:1300,success:96.3},{p:2100,e:.1,n:16,success:100}];function draw(){const d=data[mode],ok=d.n>=200&&d.p<=2640&&d.e<=.5&&d.success>=99;let decision=d.n<200?'HOLD · 样本不足，继续观察':ok?'PASS · 可以按计划扩大灰度':'STOP · 暂停 / 排查 / 视情况回滚';s.innerHTML=`<div class="release-line"><div class="release-node">基线<b>V1</b></div><span>→</span><div class="release-node">灰度<b>5%</b></div><span>→</span><div class="release-node">全量<b>${ran&&ok?'允许':'待定'}</b></div></div>`+stats(['Business Ready P75',sec(d.p),d.p<=2640?'good':'bad'],['JS 异常率',d.e+'%',d.e<=.5?'good':'bad'],['有效样本',d.n,d.n>=200?'good':'bad'],['业务成功率',d.success+'%',d.success>=99?'good':'bad'])+actions([['gate','执行灰度决策']])+(ran?badge(decision,ok):note('等待评估 · 基线 P75 为 2.2s，容许 +20%；异常率 ≤ 0.5%，成功率 ≥ 99%，最少 200 样本。'))+note('所有阈值与数据均为教学模拟。真实灰度还要控制观察窗口、分组可比性和回滚条件。');$('gate').onclick=()=>{ran=true;draw()}}switcher(r,['正常版本','性能 / 异常退化','样本不足'],i=>{mode=i;ran=false;draw()})};
V.closing=r=>{const nodes=[['理解','URL → 像素'],['度量','LCP / INP / 业务'],['排查','真实场景与证据'],['验证','复测和收益'],['预防','预算 / 灰度 / 回滚']];let g='';nodes.forEach((n,i)=>{let x=12+i*118;g+=rect(x,28,105,65,i===4?'var(--bright)':'var(--soft)','var(--line)',7)+txt(x+52.5,53,n[0],17,'middle','var(--ink)',true)+txt(x+52.5,74,n[1],9,'middle','var(--muted)');if(i<4)g+=path(`M${x+106} 60h12`,'var(--green)',2)});g+=path('M535 98v28H65V98','var(--green)',2,'dash')+txt(300,148,'持续监控与反馈',12,'middle','var(--green)',true);r.innerHTML=`<div class="grid-bg">${svg(600,165,g)}</div><div class="tiles">${[['01','接口快 ≠ 页面快'],['02','开始得晚 ≠ 执行慢'],['03','单次优化 ≠ 持续保障'],['04','功能通过 ≠ 安全上线']].map(([a,b])=>`<div class="tile"><b>${a} / ${b}</b></div>`).join('')}</div>`+actions([['restart','重新开始课程']]);$('restart').onclick=()=>go(0)};
let sequence = [], step = 0;
let releaseScene;
const expanded = new Set();
function destination(i, n=0) {
  if (all[i].id==='lifecycle') return '#/request-lifecycle/'+(n+1);
  return route(i)+(n ? '/'+(n+1) : '');
}
function go(i,n=0) {
  if(i>=0 && i<all.length) location.hash=destination(i,n);
}
function advance(delta) {
  const target=step+delta;
  if(sequence.length && target>=0 && target<sequence.length) go(page,target);
  else go(page+delta);
}
function directory(){
  $('chapters').innerHTML=groups.map((g,gi)=>{
    const open=expanded.has(gi);
    const links=g.lessons.map((lesson,j)=>{
      const i=all.findIndex(l=>l.id===lesson.id);
      return `<a href="${destination(i)}" ${i===page?'aria-current="page"':''}>♧　${esc(lesson.title)}</a>`;
    }).join('');
    return `<section><button class="folder" aria-expanded="${open}" data-group="${gi}"><span>${open?'⌄':'›'}</span><i style="--folder:${['#d9b878','#96bc83','#ad92d3','#e39871'][gi]}"></i>0${gi+1}. ${g.cn}<small>${g.lessons.length} 课</small></button><div class="tree" ${open?'':'hidden'}>${links}</div></section>`;
  }).join('');
  $('chapters').querySelectorAll('button').forEach(b=>b.onclick=()=>{
    const gi=Number(b.dataset.group);if(expanded.has(gi))expanded.delete(gi);else expanded.add(gi);directory();
  });
}
function render(i,n){
  const l=all[i];
  releaseScene?.();
  releaseScene = undefined;
  page=i;step=n;sequence=[];epoch++;
  expanded.add(l.gi); directory();
  $('visual').replaceChildren();V[l.visual]($('visual'));
  if(!sequence.length)step=0;
  const items=sequence.length?sequence.map(s=>s[0]):l.group.lessons.map(s=>s.title);
  const current=sequence.length?step:l.li;
  const unit=sequence.length?'步':'课';
  $('crumb').textContent=`0${l.gi+1}. ${l.group.cn}　/　第 ${l.li+1} 课，共 ${l.group.lessons.length} 课`;
  $('heading').textContent=l.title;$('subtitle').textContent=l.sub;
  $('meta').innerHTML=`<span>◷　${esc(l.notes.match(/^[\D]*?(\d+)\s*min/)?.[1]||'3')} 分钟</span><span>▤　${sequence.length?items.length+' 步':l.group.name}</span>`;
  $('timelineTitle').textContent=sequence.length?'本课内容':'本章课程';
  $('count').textContent=$('position').textContent=`第 ${current+1} / ${items.length} ${unit}`;
  $('track').innerHTML=items.map((name,j)=>`<button title="${esc(name)}" ${current===j?'aria-current="step"':''} class="${j<current?'done':''}"><b>${j+1}</b><span>${esc(name)}</span></button>`).join('');
  [...$('track').children].forEach((b,j)=>b.onclick=()=> sequence.length?go(i,j):go(i-l.li+j));
  $('stepTitle').textContent=sequence.length?sequence[step][0]:l.question;
  $('detail').textContent=sequence.length?sequence[step][1]:l.detail;
  $('take').textContent=l.id==='lifecycle'?journey[step][2]:l.take;
  const isJourney=l.id==='lifecycle';
  const goals=isJourney?['跟踪域名到 IP 地址的解析过程','识别连接建立和请求等待的耗时','区分文档加载与订单业务就绪']:[l.take];
  $('goal').innerHTML=goals.map(text=>`<li>${esc(text)}</li>`).join('');
  $('changes').hidden=!isJourney;
  if(isJourney){
    const changes=[['解析目标 URL'],['获得服务器 IP','DNS 查询耗时 20 ms'],['建立安全连接','累计经过 75 ms'],['服务器处理文档请求','首字节在 165 ms 抵达'],['下载文档耗时 55 ms','文档加载累计 220 ms'],['开始业务 API 请求','等待订单数据']];
    $('changes').querySelector('ul').innerHTML=changes[step].map(text=>`<li>${text}</li>`).join('');
  }
  $('speakerText').textContent=l.notes;
  $('sources').innerHTML=(l.links||[]).map(([label,url])=>`<a href="${url}" target="_blank" rel="noopener">${esc(label)} ↗</a>`).join('');
  $('prev').disabled=i===0&&step===0;
  $('next').disabled=i===all.length-1 && step>=sequence.length-1;
  $('next').textContent=step+1<sequence.length?'下一步：'+items[step+1]+'　→':i<all.length-1?'下一课　→':'课程结束';
  $('progressLabel').textContent=`课程位置　　　　　　　 ${i+1} / ${all.length}`;
  $('sidebar').classList.remove('open');$('menu').setAttribute('aria-expanded','false');
  document.title=l.title+' · Performance Lab';window.scrollTo(0,0);
}
function fromHash(){
  const [,group,number,part]=location.hash.split('/');
  if(group==='request-lifecycle')render(all.findIndex(l=>l.id==='lifecycle'),Math.max(0,parseInt(number,10)-1||0));
  else render(Math.max(0,all.findIndex(l=>l.group.id===group&&l.li===Number(number)-1)),Math.max(0,parseInt(part,10)-1||0));
}
function search(){
  const term=$('query').value.trim().toLowerCase();
  $('results').innerHTML=all.flatMap((l,i)=>(l.title+l.detail+l.group.name).toLowerCase().includes(term)?[`<a href="${destination(i)}"><small>${l.group.cn}</small>${esc(l.title)}</a>`]:[]).join('')||'<p>没有匹配的课程</p>';
}
$('search').onclick=()=>{$('query').value='';search();$('finder').showModal();$('query').focus()};
$('query').oninput=search;$('results').onclick=e=>{if(e.target.closest('a'))$('finder').close()};
$('learn').onclick=()=>go(0);
$('prev').onclick=()=>advance(-1);$('next').onclick=()=>advance(1);
$('menu').onclick=()=>$('menu').setAttribute('aria-expanded',$('sidebar').classList.toggle('open'));
$('notes').onclick=()=>{$('speaker').hidden=!$('speaker').hidden;$('notes').setAttribute('aria-pressed',String(!$('speaker').hidden));if(!$('speaker').hidden)$('speaker').scrollIntoView({block:'nearest'})};
$('theme').onclick=()=>document.body.classList.toggle('dark');
$('present').onclick=()=>$('present').setAttribute('aria-pressed',document.body.classList.toggle('present'));
window.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!$('finder').open)$('search').click();return}
  if($('finder').open||e.ctrlKey||e.metaKey||e.altKey||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();advance(e.key==='ArrowRight'?1:-1)}
  else if(e.key.toLowerCase()==='n')$('notes').click();
  else if(e.key.toLowerCase()==='f')$('present').click();
  else if(e.key==='Escape'&&document.body.classList.contains('present'))$('present').click();
  else if(e.key.toLowerCase()==='r')$('replay')?.click();
  else if(e.code==='Space'&&$('pause')&&!e.target.closest('button,a')){e.preventDefault();$('pause').click()}
});
window.addEventListener('hashchange',fromHash);fromHash();
