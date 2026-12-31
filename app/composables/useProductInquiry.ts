import { computed, onScopeDispose, ref } from 'vue'

export function useProductInquiry(shouldFail: () => boolean, onSuccess: () => void) {
  const state = ref<'idle' | 'pending' | 'success' | 'error'>('idle')
  const locked = computed(() => state.value === 'pending' || state.value === 'success')
  let timer: ReturnType<typeof setTimeout> | undefined

  function submit() {
    // Keep keyboard focus on the button during the simulated request.
    if (locked.value) return
    state.value = 'pending'
    timer = setTimeout(() => {
      if (shouldFail()) {
        state.value = 'error'
        return
      }
      state.value = 'success'
      onSuccess()
    }, 600)
  }

  onScopeDispose(() => clearTimeout(timer))
  return { state, locked, submit }
}
