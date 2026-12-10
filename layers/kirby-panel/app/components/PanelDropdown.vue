<script setup lang="ts">
defineProps<{
  options?: PanelDropdownOption[]
  alignY?: 'top' | 'bottom'
  selected?: number
}>()
</script>

<template>
  <!-- Kirby's `k-dropdown` is a `<dialog>` its script mounts and positions with
       inline `top` and `left`. A Mock runs no script, so the class goes on a
       plain element that hangs from its trigger in flow, on Kirby's dropdown
       layer for want of the top layer. -->
  <div
    class="panel-dropdown k-dropdown z-(--z-dropdown)"
    :class="alignY !== 'top' && 'top-full'"
    :data-align-y="alignY"
  >
    <slot>
      <template v-for="(item, index) in options" :key="index">
        <hr v-if="item === '-'" />
        <k-dropdown-item
          v-else
          v-bind="item"
          :class="index === selected && '[--button-color-back:var(--dropdown-color-hr)]'"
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
