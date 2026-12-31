import { computed, onScopeDispose, ref } from 'vue'

type Demo = 'loading' | 'error' | 'error-repeat'

function isDemo(value: unknown): value is Demo {
  return value === 'loading' || value === 'error' || value === 'error-repeat'
}

export function useCatalogLoad(matches: () => number, initialDemo?: unknown) {
  // Render demo placeholders on the server, but only start timers after mount.
  const status = ref<'ready' | 'loading' | 'error'>(isDemo(initialDemo) ? 'loading' : 'ready')
  const count = computed(() => status.value === 'ready' ? matches() : undefined)
  const state = computed(() => count.value === 0 ? 'empty' : status.value)
  let timer: ReturnType<typeof setTimeout> | undefined
  let repeatFailure = false

  function simulate(mode: unknown) {
    clearTimeout(timer)
    if (!isDemo(mode)) {
      status.value = 'ready'
      return
    }
    repeatFailure = mode === 'error-repeat'
    status.value = 'loading'
    timer = setTimeout(() => {
      status.value = mode === 'loading' ? 'ready' : 'error'
    }, 900)
  }

  function retry() {
    if (status.value === 'error') simulate(repeatFailure ? 'error-repeat' : 'loading')
  }

  onScopeDispose(() => clearTimeout(timer))
  return { state, count, simulate, retry }
}
