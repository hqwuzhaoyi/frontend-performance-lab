import { gsap } from 'gsap';
import { computed, onMounted, onScopeDispose, ref, watch } from 'vue';

const defaultDuration = 1800;

export function useStepPlayback(currentStep) {
  const progress = ref(1);
  const paused = ref(true);
  const replayKey = ref(0);
  const clock = { progress: 0 };
  let tween;
  let preference;
  let stillFrame = true;
  const durationOverride = ref(null);
  const duration = computed(() => durationOverride.value ?? currentStep.value?.duration ?? defaultDuration);
  const motionAvailable = computed(() => duration.value > 0);

  function configure(position) {
    tween?.kill();
    tween = undefined;
    clock.progress = 0;
    if (!motionAvailable.value) {
      paused.value = true;
      progress.value = 1;
      return;
    }
    tween = gsap.fromTo(clock, { progress: 0 }, {
      progress: 1,
      duration: duration.value / 1000,
      ease: 'none',
      repeat: -1,
      repeatDelay: 1.4,
      paused: true,
      onUpdate: () => { progress.value = clock.progress; },
    });
    tween.progress(position, true);
    progress.value = position;
    if (!paused.value) tween.play();
  }

  function reset(respectPreference = true) {
    stillFrame = respectPreference && Boolean(preference?.matches);
    paused.value = stillFrame;
    configure(stillFrame ? 1 : 0);
  }

  function updateDuration(milliseconds) {
    if (!Number.isFinite(milliseconds) || milliseconds < 0 || milliseconds === durationOverride.value) return;
    durationOverride.value = milliseconds;
    if (preference) configure(progress.value);
  }

  function replay() {
    if (!motionAvailable.value) return;
    reset(false);
    replayKey.value += 1;
  }

  function refresh() {
    if (!motionAvailable.value) return;
    if (preference?.matches) {
      reset();
    } else {
      configure(paused.value ? progress.value : 0);
    }
    replayKey.value += 1;
  }

  function toggle() {
    if (!tween) return;
    if (stillFrame) {
      replay();
      return;
    }
    paused.value = !paused.value;
    tween.paused(paused.value);
  }

  function seek(fraction) {
    if (!motionAvailable.value || !Number.isFinite(fraction)) return;
    paused.value = true;
    stillFrame = false;
    const position = Math.max(0, Math.min(1, fraction));
    tween?.pause().progress(position, true);
    progress.value = position;
  }

  function onPreferenceChange() {
    reset();
    replayKey.value += 1;
  }

  watch(currentStep, () => {
    durationOverride.value = null;
    if (preference) reset();
  }, { flush: 'sync' });

  onMounted(() => {
    preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    preference.addEventListener('change', onPreferenceChange);
    reset();
  });

  onScopeDispose(() => {
    tween?.kill();
    preference?.removeEventListener('change', onPreferenceChange);
  });

  return { progress, paused, replayKey, motionAvailable, replay, refresh, toggle, seek, updateDuration };
}
