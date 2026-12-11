<script setup lang="ts">
import '#kirby-panel/components/Forms/Writer/Toolbar.vue?vue&type=style&index=0&lang.css'

const props = defineProps<{
  type?: PanelFieldType
  value?: string
  selection?: string
  /**
   * Copilot's ghost text, which follows the last node. Empty while the provider
   * has not answered, when the plugin shows its pulsing indicator instead.
   */
  suggestion?: string
  /**
   * A drawn caret at the end of the text, for a Mock that takes no input. The
   * input carries Kirby's focus outline with it, without taking the focus.
   */
  hasCaret?: boolean
  placeholder?: string
  /**
   * A textarea's `buttons` as its blueprint names them, an object for a button
   * whose click the Mock stages. The writer's toolbar is drawn from objects.
   */
  buttons?: boolean | (Record<string, unknown> | string)[]
}>()

const emit = defineEmits<{ input: [value: string] }>()

const field = inject(panelFieldKey, undefined)
const type = computed(() => props.type ?? field?.type.value ?? 'textarea')

watchEffect(() => {
  if (field) field.value.value = props.value
})

/**
 * One entry per ProseMirror node: the writer stores HTML and renders a node per
 * paragraph, so plain text splits on a blank line to reach the same markup.
 * Each paragraph splits again around the selection, since only a node of its
 * own can be painted.
 */
const paragraphs = computed(() =>
  (props.value?.split('\n\n') ?? []).map((paragraph) => {
    const start = props.selection ? paragraph.indexOf(props.selection) : -1
    if (start === -1) return [{ text: paragraph }]
    const end = start + props.selection!.length
    return [
      { text: paragraph.slice(0, start) },
      { text: paragraph.slice(start, end), selected: true },
      { text: paragraph.slice(end) },
    ]
  }),
)

const writerButtons = computed(() => (Array.isArray(props.buttons) ? props.buttons : undefined))
</script>

<template>
  <k-input :type="type" :class="[hasCaret && '[outline:var(--input-outline-focus)]']">
    <PanelWriter v-if="type === 'writer'" :value="value" :placeholder="placeholder">
      <template #toolbar>
        <k-toolbar v-if="writerButtons" :buttons="writerButtons" class="k-writer-toolbar" />
      </template>
      <!-- The selection is painted, since a native one ends once the dialog
           takes focus. -->
      <p v-for="(paragraph, index) in paragraphs" :key="index">
        <template v-for="(segment, segmentIndex) in paragraph" :key="segmentIndex"
          ><span v-if="segment.selected" class="bg-[Highlight] text-[HighlightText]">{{
            segment.text
          }}</span
          ><template v-else>{{ segment.text }}</template></template
        ><template v-if="index === paragraphs.length - 1"
          ><span v-if="hasCaret" class="-me-px border-e" /><span
            v-if="suggestion !== undefined"
            :class="suggestion ? 'k-copilot-suggestion-text' : 'k-copilot-suggestion-indicator'"
            contenteditable="false"
            >{{ suggestion }}</span
          ></template
        >
      </p>
      <p v-if="!paragraphs.length"><br /></p>
    </PanelWriter>

    <k-textarea-input
      v-else-if="type === 'textarea'"
      :id="field?.id"
      :value="value"
      :placeholder="placeholder"
      :buttons="buttons ?? false"
      @input="emit('input', $event)"
    />

    <component
      :is="`k-${type}-input`"
      v-else
      :id="field?.id"
      :value="value"
      :placeholder="placeholder"
      @input="emit('input', $event)"
    />
  </k-input>
</template>
