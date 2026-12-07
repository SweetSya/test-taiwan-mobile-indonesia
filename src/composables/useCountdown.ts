import { computed, onMounted, onUnmounted, ref } from 'vue'

function padTwo(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0')
}

export function useCountdown(initialSeconds = 56737) {
  const remainingSeconds = ref(Math.max(0, Math.floor(initialSeconds)))
  let intervalId: ReturnType<typeof setInterval> | null = null

  function stop(): void {
    if (intervalId !== null) {
      clearInterval(intervalId)
      intervalId = null
    }
  }

  onMounted(() => {
    if (remainingSeconds.value <= 0) return
    intervalId = setInterval(() => {
      if (remainingSeconds.value <= 1) {
        remainingSeconds.value = 0
        stop()
        return
      }
      remainingSeconds.value -= 1
    }, 1000)
  })

  onUnmounted(stop)

  const formatted = computed(() => {
    const total = remainingSeconds.value
    const hours = Math.floor(total / 3600)
    const minutes = Math.floor((total % 3600) / 60)
    const seconds = total % 60
    return `${padTwo(hours)}J : ${padTwo(minutes)}M : ${padTwo(seconds)}D`
  })

  return {
    remainingSeconds,
    formatted,
  }
}
