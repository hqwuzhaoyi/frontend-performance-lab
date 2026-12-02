import { defineAsyncComponent, defineComponent, h, toHandlerKey } from 'vue';

const LoadingScene = defineComponent({
  inheritAttrs: false,
  setup() {
    return () => h('p', { class: 'scene-status', role: 'status' }, '课程场景加载中…');
  },
});

const UnavailableScene = defineComponent({
  inheritAttrs: false,
  setup() {
    return () => h('div', { class: 'scene-status' }, [
      h('p', { role: 'alert' }, '课程场景加载失败。'),
      h('button', {
        type: 'button',
        class: 'action',
        onClick: () => window.location.reload(),
      }, '重新加载课程'),
    ]);
  },
});

export function createSceneComponent(load) {
  return defineAsyncComponent({
    loadingComponent: LoadingScene,
    delay: 200,
    async loader() {
      let component;
      try {
        ({ default: component } = await load());
      } catch (error) {
        // Resolve a fallback in the browser so it works during initial hydration too.
        // A broken scene module should still fail the static site build.
        if (import.meta.env.SSR) throw error;
        return UnavailableScene;
      }
      const declared = component.emits ?? [];
      const events = Array.isArray(declared) ? declared : Object.keys(declared);
      const handlers = new Set(events.map(toHandlerKey));

      return defineComponent({
        inheritAttrs: false,
        setup(_, { attrs }) {
          // Forward only declared listeners so scenes with multiple roots don't receive them as DOM attrs.
          return () => h(component, Object.fromEntries(Object.entries(attrs)
            .filter(([key]) => !/^on[A-Z]/.test(key) || handlers.has(key))));
        },
      });
    },
  });
}
