'use strict';
const LabPlayback = (() => {
  const { fmt, sec, esc } = LabUI;
  // One simulated second takes three seconds on screen so the request handoffs are visible.
  function simulationPlayer(controls, duration, draw, previous) {
    const clock = { ms: 0 };
    const slider = controls.querySelector('input');
    const output = controls.querySelector('output');
    const pause = controls.querySelector('#pause');
    const timeline = gsap.timeline({
      paused: true,
      onUpdate: paint,
      onComplete: updateButton,
    });
    timeline.to(clock, {
      ms: duration,
      duration: (duration * 3) / 1000,
      ease: 'none',
    });
    slider.max = duration;

    function paint() {
      const time = Math.round(clock.ms);
      slider.value = time;
      slider.setAttribute('aria-valuetext', fmt(time));
      output.textContent = sec(time);
      draw(time);
    }
    function updateButton() {
      pause.textContent =
        timeline.progress() === 1
          ? '↻ 再播放'
          : timeline.paused()
            ? '▷ 播放'
            : 'Ⅱ 暂停';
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
    } else if (matchMedia('(prefers-reduced-motion: reduce)').matches)
      timeline.progress(1);
    else timeline.play();
    paint();
    updateButton();
    return {
      snapshot: () => ({
        progress: timeline.progress(),
        playing: timeline.isActive(),
      }),
      stop: () => timeline.kill(),
    };
  }

  // Request rows share a single simulated clock, including optional wait intervals.
  function requestTimeline(
    root,
    { tasks, duration, describe, wait },
    previous,
  ) {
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
      previous,
    );
  }

  function playbackButtons(className) {
    return `<div class="${className}"><button id="replay">↻ 重播</button><button id="pause" aria-pressed="false">Ⅱ 暂停</button></div>`;
  }
  function packetPlayer(root, signal) {
    const packet = root.querySelector('.packet');
    const pause = root.querySelector('#pause'),
      replay = root.querySelector('#replay');
    pause.disabled = replay.disabled = !packet;
    if (!packet) return () => {};
    const route = root.querySelector('[data-packet-path]').getAttribute('d');
    packet.style.offsetPath = 'path("' + route + '")';
    const animation = packet.animate(
      [{ offsetDistance: '0%' }, { offsetDistance: '100%' }],
      {
        duration: 1600,
        iterations: Infinity,
        direction: 'alternate',
        easing: 'ease-in-out',
      },
    );
    function setPaused(value) {
      if (value) animation.pause();
      else animation.play();
      pause.textContent = value ? '▷ 播放' : 'Ⅱ 暂停';
      pause.setAttribute('aria-pressed', String(value));
    }
    setPaused(matchMedia('(prefers-reduced-motion: reduce)').matches);
    pause.onclick = () => setPaused(animation.playState === 'running');
    replay.onclick = () => {
      animation.currentTime = 0;
      setPaused(false);
    };
    function stop() {
      animation.cancel();
      signal.removeEventListener('abort', stop);
    }
    signal.addEventListener('abort', stop, { once: true });
    return stop;
  }
  return { requestTimeline, playbackButtons, packetPlayer };
})();
