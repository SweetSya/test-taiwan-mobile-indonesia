import { onScopeDispose, ref, watch, type Ref } from 'vue'

export function useDebounce<T>(source: Ref<T>, delayMs = 300): Ref<T> {
  const debounced = ref(source.value) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | null = null

  function clearPending(): void {
    if (timer !== null) {
      clearTimeout(timer)
      timer = null
    }
  }

  watch(source, (nextValue) => {
    clearPending()
    if (delayMs <= 0) {
      debounced.value = nextValue
      return
    }
    timer = setTimeout(() => {
      debounced.value = nextValue
      timer = null
    }, delayMs)
  })

  onScopeDispose(clearPending)

  return debounced
}
