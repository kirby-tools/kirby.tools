import { translate } from '#panel-mock/translate'

interface CopilotResult<Answer> {
  prompt: string
  answer: Answer
  isRetry: boolean
}

/**
 * Runs a Mock's composer session: a prompt, a follow-up or **Try again**
 * streams a scripted answer into the host's sink, and one that completes leaves
 * a result the session bar steps through.
 */
export function useCopilotComposer<Answer>({
  prompt,
  followUp,
  answers,
  initialResults = [],
  render,
  open,
  close,
  notify,
}: {
  /** The prompt in the composer's editor, which the reader can't write in. */
  prompt: MaybeRefOrGetter<string>
  /** The follow-up in the editor while the only result is on screen. */
  followUp?: MaybeRefOrGetter<string>
  /** What Copilot answers: the first to a prompt, the one after the result on screen to a follow-up or **Try again**. */
  answers: Answer[]
  /** The results the session opens with, the last one on screen and already in the sink. */
  initialResults?: Omit<CopilotResult<Answer>, 'isRetry'>[]
  /**
   * Draws an answer in the sink up to the given token count and reports
   * whether it is complete. Without an answer, it puts back what the sink held
   * before the session.
   */
  render: (answer: Answer | undefined, tokenCount: number) => boolean
  open: () => void
  close: () => void
  notify: (notification: PanelNotificationProps) => void
}) {
  const hasSession = ref(initialResults.length > 0)
  const results = shallowRef<CopilotResult<Answer>[]>(
    initialResults.map((result) => ({ ...result, isRetry: false })),
  )
  /** Result on screen, `-1` for what the sink held before the session. */
  const index = ref(results.value.length - 1)
  const pendingResult = shallowRef<CopilotResult<Answer>>()
  const isRunning = computed(() => pendingResult.value !== undefined)

  const { start: startStream, stop: stopStream } = useTokenStream((tokenCount) => {
    const result = pendingResult.value!
    const isComplete = render(result.answer, tokenCount)

    if (isComplete) {
      results.value = [...results.value, result]
      index.value = results.value.length - 1
      pendingResult.value = undefined
      notify({ text: translate('johannschopplich.copilot.notification.success') })
    }

    return isComplete
  })

  const session = computed<PanelCopilotComposerSession | undefined>(() => {
    if (!hasSession.value) return

    const result = pendingResult.value ?? results.value[index.value]

    return {
      prompt: result?.prompt ?? '',
      isRetry: result?.isRetry,
      index: index.value,
      count: results.value.length,
      isRunning: isRunning.value,
    }
  })

  // The plugin's editor gives its prompt to the run and gets it back from one
  // that left no result.
  const userPrompt = computed(() => {
    if (isRunning.value) return ''
    // The reader can't write in the editor, so a lone result comes with a
    // follow-up to send.
    if (index.value >= 0) return results.value.length === 1 ? (toValue(followUp) ?? '') : ''
    return results.value.length > 0 ? '' : toValue(prompt)
  })

  function run(result: Omit<CopilotResult<Answer>, 'answer'>) {
    if (isRunning.value) return

    const answerOnScreen = results.value[index.value]?.answer
    const answerIndex = answerOnScreen === undefined ? 0 : answers.indexOf(answerOnScreen) + 1

    // Under reduced motion the stream completes before `startStream` returns.
    pendingResult.value = { ...result, answer: answers[answerIndex % answers.length]! }
    startStream()
  }

  function submit() {
    hasSession.value = true
    run({ prompt: userPrompt.value, isRetry: false })
  }

  // The original on screen leaves a retry no task to try again.
  function retry() {
    if (index.value >= 0) run({ prompt: '', isRetry: true })
  }

  function step(offset: -1 | 1) {
    if (isRunning.value) return

    index.value += offset
    render(results.value[index.value]?.answer, Infinity)
  }

  function stop() {
    if (!isRunning.value) return

    stopStream()
    pendingResult.value = undefined
    render(results.value[index.value]?.answer, Infinity)
  }

  // An ended session leaves the sink as it is.
  function endSession() {
    stopStream()
    pendingResult.value = undefined
    results.value = []
    index.value = -1
    hasSession.value = false
  }

  // The plugin refuses to end a session while it runs.
  function openComposer() {
    if (isRunning.value) {
      notify({
        text: translate('johannschopplich.copilot.notification.running'),
        icon: 'info',
        theme: 'info',
      })
      return
    }
    endSession()
    open()
  }

  function closeComposer() {
    endSession()
    close()
  }

  // In the plugin, Escape stops a run before it closes the composer.
  function cancel() {
    if (isRunning.value) stop()
    else closeComposer()
  }

  return {
    session,
    userPrompt,
    isRunning,
    openComposer,
    closeComposer,
    cancel,
    submit,
    retry,
    step,
    stop,
  }
}
