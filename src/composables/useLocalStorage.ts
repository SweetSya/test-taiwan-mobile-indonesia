import { ref, watch, type Ref } from 'vue'

function cloneValue<T>(value: T): T {
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(value)
    } catch {
      // fallback below
    }
  }
  return JSON.parse(JSON.stringify(value)) as T
}

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined' || !window.localStorage) {
    return cloneValue(fallback)
  }

  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) {
      return cloneValue(fallback)
    }
    return JSON.parse(raw) as T
  } catch {
    return cloneValue(fallback)
  }
}

function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Abaikan error quota/private mode agar UI tetap berjalan lancar
  }
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
): { state: Ref<T>; reset: () => void } {
  const state = ref<T>(readStorage(key, initialValue)) as Ref<T>

  watch(
    state,
    (nextValue) => {
      writeStorage(key, nextValue)
    },
    { deep: true },
  )

  function reset(): void {
    state.value = cloneValue(initialValue)
    writeStorage(key, state.value)
  }

  return { state, reset }
}
