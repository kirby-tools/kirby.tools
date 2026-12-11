<script setup lang="ts">
import { extensions } from '#panel-mock/extensions'

const PROMPT = 'Write a one-sentence description for "{title}".'
const PREVIEW = PROMPT.replace('{title}', EXHIBITION_PAGE.title)

const FOLLOW_UP = 'Shorter, and add a call to action.'

const ANSWERS = [
  'Twenty-eight large-format photographs of rooms just after the people have gone, made over six winters in northern Germany and on the Faroe Islands.',
  'Twenty-eight photographs of rooms just after the people have gone. See them from 12 September – book your ticket now.',
  'Rooms just after the people have gone, in twenty-eight photographs. Visit from 12 September – tickets are on sale now.',
]

const description = ref(ANSWERS[1]!)
let originalDescription = ''
const isComposerOpen = ref(true)
// The composer's key, so each open by the reader remounts and focuses it.
const openCount = ref(0)
const { notification, open: openNotification, close: closeNotification } = usePanelNotification()

const { session, userPrompt, openComposer, closeComposer, cancel, submit, retry, step, stop } =
  useCopilotComposer({
    prompt: PROMPT,
    followUp: FOLLOW_UP,
    answers: ANSWERS,
    initialResults: [
      { prompt: PROMPT, answer: ANSWERS[0]! },
      { prompt: FOLLOW_UP, answer: ANSWERS[1]! },
    ],
    render,
    open() {
      closeNotification()
      originalDescription = description.value
      isComposerOpen.value = true
      openCount.value++
    },
    close() {
      isComposerOpen.value = false
    },
    notify: openNotification,
  })

const TOOLBAR_BUTTONS = [
  'bold',
  'italic',
  '|',
  { ...extensions.textareaButtons.copilot, click: openComposer },
]

// The plugin ends the session once the editor edits the field.
function edit(value: string) {
  description.value = value
  if (session.value) closeComposer()
}

function render(answer: string | undefined, tokenCount: number) {
  const { take, hasTokensLeft } = createTokenBudget(tokenCount)
  description.value = answer ? take(answer) : originalDescription
  return hasTokensLeft()
}
</script>

<template>
  <PanelMock class="[&_.panel-mock-stage]:min-h-72" :is-dialog-modal="!session" @cancel="cancel">
    <PanelField label="Description" name="description" type="textarea">
      <PanelInput :value="description" :buttons="TOOLBAR_BUTTONS" @input="edit" />
    </PanelField>

    <PanelNotification v-if="notification" v-bind="notification" @click="closeNotification" />

    <template v-if="isComposerOpen" #dialog>
      <PanelCopilotComposer
        :key="openCount"
        sink-field-name="description"
        :autofocus="openCount > 0"
        :user-prompt="userPrompt"
        :preview="PREVIEW"
        :session="session"
        @cancel="closeComposer"
        @step="step"
        @retry="retry"
        @stop="stop"
        @submit="submit"
      />
    </template>
  </PanelMock>
</template>
