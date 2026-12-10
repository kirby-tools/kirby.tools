/**
 * Tracks the session a Mock's composer shows: the plugin keeps the composer
 * docked from the first prompt on.
 */
export function useCopilotSession(isGenerating: Ref<boolean>) {
  const hasSession = ref(false)
  /** Prompt of the run in progress or of its result, which the editor no longer holds. */
  const submittedPrompt = ref<string>()

  const session = computed(() => {
    if (!hasSession.value) return

    const hasResult = submittedPrompt.value !== undefined && !isGenerating.value

    return {
      prompt: submittedPrompt.value ?? '',
      index: hasResult ? 0 : -1,
      count: hasResult ? 1 : 0,
      isRunning: isGenerating.value,
    }
  })

  function start(prompt: string) {
    hasSession.value = true
    submittedPrompt.value = prompt
  }

  /** The plugin hands back the prompt of a run without a result. */
  function returnPrompt() {
    submittedPrompt.value = undefined
  }

  function end() {
    hasSession.value = false
    submittedPrompt.value = undefined
  }

  return { session, submittedPrompt, start, returnPrompt, end }
}
