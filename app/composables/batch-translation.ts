import { translate } from '#panel-mock/translate'

export const LANGUAGE_TRANSLATION_DURATION = 500

export function useBatchTranslation(options: {
  stepDuration: number
  notify: (notification: PanelNotificationProps) => void
  complete: () => void
}) {
  const reducedMotion = usePreferredReducedMotion()
  const isTranslating = ref(false)
  let stepCount = 0
  let completedCount = 0

  const { pause, resume } = useIntervalFn(translateNext, options.stepDuration, {
    immediate: false,
  })

  function start(count: number) {
    if (count === 0) return

    stepCount = count
    completedCount = 0
    isTranslating.value = true

    if (reducedMotion.value === 'reduce') {
      // A tick later, so a watcher of `isTranslating` sees the run.
      nextTick(completeRun)
      return
    }

    notifyProgress()
    resume()
  }

  function stop() {
    pause()
    isTranslating.value = false
  }

  function translateNext() {
    if (completedCount < stepCount) {
      completedCount++
      notifyProgress()
      return
    }

    completeRun()
  }

  function notifyProgress() {
    options.notify({
      text: translate('johannschopplich.content-translator.notification.batchTranslating', {
        current: completedCount,
        total: stepCount,
      }),
      icon: 'loader',
      theme: 'info',
    })
  }

  function completeRun() {
    stop()
    options.complete()
    options.notify({
      text: translate('johannschopplich.content-translator.notification.batchTranslated'),
    })
  }

  return { isTranslating, start, stop }
}
