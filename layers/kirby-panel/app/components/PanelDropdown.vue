<script setup lang="ts">
defineProps<{
  options?: PanelDropdownOption[]
  alignX?: 'start' | 'end'
  alignY?: 'top' | 'bottom'
  selected?: number
}>()
</script>

<template>
  <!-- Kirby's `k-dropdown` is a `<dialog>` its script mounts and positions with
       inline `top` and `left`. A Mock runs no script, so the class goes on a
       plain element and the style block below places it. -->
  <div
    class="panel-dropdown k-dropdown"
    :class="alignY !== 'top' && 'top-full'"
    :data-align-x="alignX"
    :data-align-y="alignY"
  >
    <slot>
      <template v-for="(item, index) in options" :key="index">
        <hr v-if="item === '-'" />
        <k-dropdown-item
          v-else
          v-bind="item"
          :class="index === selected && 'panel-dropdown-item-selected'"
        >
          <span class="inline-flex w-full items-center gap-[var(--spacing-3)]">
            <span class="truncate leading-[1.5]">{{ item.text }}</span>
            <span
              v-if="item.info"
              class="truncate text-[length:var(--text-xs)]/[1.5] text-[color:var(--color-text-dimmed)]"
              >{{ item.info }}</span
            >
          </span>
        </k-dropdown-item>
      </template>
    </slot>
  </div>
</template>

<style>
/* Kirby's cap on `.k-picklist-input-body`, where the half row leaves the tenth
   item visibly cut so the list reads as scrollable. */
.panel-mock {
  --panel-dropdown-cap: calc(var(--button-height) * 9.5 + 2px * 9 + var(--dropdown-padding));
}

/* Kirby's script measures `left` and leaves the `end` alignment itself to a
   `-100%` translation. The Mock has no script, so `left` comes off the trigger
   the dropdown follows in flow. */
.panel-dropdown[data-align-x='end'] {
  left: 100%;
}

.panel-dropdown-item-selected {
  --button-color-back: var(--dropdown-color-hr);
}
</style>
