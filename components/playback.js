'use strict';
const LabPlayback = (() => {
  const { fmt, sec, esc } = LabUI;
  // The lesson draws the finished state first. Only its transient motion is owned here.
  function stepMotion() {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const active = new Set();
    function clear() {
      for (const animation of active) animation.cancel();
      active.clear();
    }
    reduced.addEventListener('change', () => {
      if (reduced.matches) clear();
    });
    function animate(element, keyframes, options = {}) {
      if (!element?.isConnected || reduced.matches) return null;
      const animation = element.animate(keyframes, {
        duration: 600, easing: 'ease-out', fill: 'backwards', ...options,
      });
      active.add(animation);
      const forget = () => active.delete(animation);
      animation.addEventListener('cancel', forget, { once: true });
      if (options.fill !== 'forwards' && options.fill !== 'both')
        animation.addEventListener('finish', forget, { once: true });
      return animation;
    }
    return { animate, clear };
  }

  // One simulated second takes three seconds on screen so the request handoffs are visible.
  function simulationPlayer(controls, duration, draw) {
    const slider = controls.querySelector('input'),
      output = controls.querySelector('output');
    const pause = controls.querySelector('#pause'),
      clock = { ms: 0 };
    let start = 0,
      end = duration,
      tween;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    slider.max = duration;
    function paint() {
      const time = Math.round(clock.ms);
      slider.value = time;
      slider.setAttribute('aria-valuetext', fmt(time));
      output.textContent = sec(time);
      draw(time);
    }
    function play() {
      tween?.kill();
      if (clock.ms >= end) clock.ms = start;
      paint();
      pause.textContent = 'Ⅱ 暂停';
      tween = gsap.to(clock, {
        ms: end,
        duration: ((end - clock.ms) * 3) / 1000,
        ease: 'none',
        onUpdate: paint,
        onComplete: () => {
          pause.textContent = '↻ 再播放';
        },
      });
    }
    function segment(from, to) {
      tween?.kill();
      start = from;
      end = to;
      clock.ms = from;
      if (reduced.matches) {
        clock.ms = end;
        paint();
        pause.textContent = '↻ 再播放';
      } else play();
    }
    pause.onclick = () => {
      if (tween?.isActive()) {
        tween.pause();
        pause.textContent = '▷ 播放';
      } else play();
    };
    controls.querySelector('#replay').onclick = () => {
      clock.ms = start;
      play();
    };
    slider.oninput = () => {
      tween?.kill();
      start = 0;
      end = duration;
      clock.ms = Number(slider.value);
      paint();
      pause.textContent = clock.ms === end ? '↻ 再播放' : '▷ 播放';
    };
    function respectPreference() {
      if (reduced.matches) segment(start, end);
    }
    reduced.addEventListener('change', respectPreference);
    function stop() {
      tween?.kill();
      reduced.removeEventListener('change', respectPreference);
    }
    return { segment, stop };
  }

  // Request rows share a single simulated clock, including optional wait intervals.
  function requestTimeline(root, { tasks, duration, describe, wait }) {
    const percent = (ms) => (ms / duration) * 100 + '%';
    const ticks = [0, 0.25, 0.5, 0.75, 1]
      .map(
        (fraction) =>
          `<span>${Number(((duration * fraction) / 1000).toFixed(2))}${fraction === 1 ? ' s' : ''}</span>`,
      )
      .join('');
    const rows = tasks
      .map(([label, start, end, color], index) => {
        const waiting =
          wait?.row === index
            ? `<span class="wf-wait" style="left:${percent(wait.start)};width:${percent(wait.end - wait.start)}">${esc(wait.label)}</span>`
            : '';
        return `<div class="wf-row"><b>${esc(label)}</b><div class="wf-lane">${waiting}<span class="wf-span" style="left:${percent(start)};width:${percent(end - start)};--fill:${color}"><i></i></span></div><small>${end - start} ms</small></div>`;
      })
      .join('');
    root.innerHTML = `<section class="wf-chart" aria-label="模拟请求瀑布图"><div class="wf-axis">${ticks}</div><div class="wf-rows">${rows}<div class="wf-overlay"><i class="wf-head"></i></div></div></section>
  <div class="wf-controls"><button id="pause"></button><button id="replay">↻ 重播</button><input type="range" min="0" step="10" aria-label="模拟时间"><output></output></div><p class="wf-status"></p>`;
    const bars = [...root.querySelectorAll('.wf-span i')];
    const head = root.querySelector('.wf-head'),
      status = root.querySelector('.wf-status');
    return simulationPlayer(
      root.querySelector('.wf-controls'),
      duration,
      (time) => {
        head.style.left = percent(time);
        bars.forEach((bar, i) => {
          const [, from, to] = tasks[i];
          bar.style.transform =
            'scaleX(' +
            Math.max(0, Math.min(1, (time - from) / (to - from))) +
            ')';
        });
        const message = describe(time);
        if (message !== status.textContent) status.textContent = message;
      },
    );
  }

  function playbackButtons(className) {
    return `<div class="${className}"><button id="replay">↻ 重播</button><button id="pause" aria-pressed="false">Ⅱ 暂停</button></div>`;
  }
  function packetPlayer(root, signal, { direction = 'alternate', color } = {}) {
    const packet = root.querySelector('.packet');
    const pause = root.querySelector('#pause'),
      replay = root.querySelector('#replay');
    pause.disabled = replay.disabled = !packet;
    if (!packet) return () => {};
    const route = root.querySelector('[data-packet-path]').getAttribute('d');
    packet.style.offsetPath = 'path("' + route + '")';
    if (color) packet.setAttribute('fill', color);
    const animation = packet.animate(
      [{ offsetDistance: '0%' }, { offsetDistance: '100%' }],
      {
        duration: 1600,
        iterations: Infinity,
        direction,
        easing: 'ease-in-out',
      },
    );
    function setPaused(value) {
      if (value) animation.pause();
      else animation.play();
      pause.textContent = value ? '▷ 播放' : 'Ⅱ 暂停';
      pause.setAttribute('aria-pressed', String(value));
    }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    function respectPreference() {
      if (reduced.matches) setPaused(true);
    }
    setPaused(reduced.matches);
    reduced.addEventListener('change', respectPreference);
    pause.onclick = () => setPaused(animation.playState === 'running');
    replay.onclick = () => {
      animation.currentTime = 0;
      setPaused(false);
    };
    function stop() {
      animation.cancel();
      reduced.removeEventListener('change', respectPreference);
      signal.removeEventListener('abort', stop);
    }
    signal.addEventListener('abort', stop, { once: true });
    return stop;
  }
  return { stepMotion, requestTimeline, playbackButtons, packetPlayer };
})();
