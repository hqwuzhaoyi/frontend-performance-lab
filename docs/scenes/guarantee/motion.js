import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

export const playbackProps = {
  step: { type: Number, default: 0 },
  paused: Boolean,
  replayKey: Number,
  progress: { type: Number, default: 1 },
};

export function easeOut(progress) {
  const fraction = Math.max(0, Math.min(1, progress));
  return 1 - (1 - fraction) ** 3;
}

export function reveal(elapsed, delay = 0) {
  const fraction = easeOut((elapsed - delay) / 320);
  return { opacity: .25 + .75 * fraction, translate: `0 ${4 * (1 - fraction)}px` };
}

export function useSceneTime(props, duration) {
  const localElapsed = ref(null);
  const reducedMotion = ref(false);
  let preference;
  let handle;
  let previousFrame;

  function suspend() {
    if (handle != null) cancelAnimationFrame(handle);
    handle = undefined;
    previousFrame = undefined;
  }

  function tick(timestamp) {
    if (previousFrame != null) {
      localElapsed.value = Math.min(duration, localElapsed.value + timestamp - previousFrame);
    }
    previousFrame = timestamp;
    if (localElapsed.value < duration) handle = requestAnimationFrame(tick);
    else suspend();
  }

  function resume() {
    if (!reducedMotion.value && !props.paused && localElapsed.value != null && localElapsed.value < duration) {
      handle = requestAnimationFrame(tick);
    }
  }

  function replayExperiment() {
    suspend();
    localElapsed.value = 0;
    resume();
  }

  function syncPreference() {
    reducedMotion.value = preference.matches;
    suspend();
    resume();
  }

  watch(() => [props.step, props.replayKey], () => {
    suspend();
    localElapsed.value = null;
  });
  watch(() => props.paused, () => {
    suspend();
    resume();
  });

  onMounted(() => {
    preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    syncPreference();
    preference.addEventListener('change', syncPreference);
  });
  onUnmounted(() => {
    preference.removeEventListener('change', syncPreference);
    suspend();
  });

  const elapsed = computed(() => {
    if (localElapsed.value == null) return props.progress * duration;
    return reducedMotion.value ? duration : localElapsed.value;
  });

  return { elapsed, replayExperiment };
}
