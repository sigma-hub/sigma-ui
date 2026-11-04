<script setup lang="ts">
import { useAttrs } from 'vue';

import { TreeItem, type TreeItemEmits, type TreeItemProps, useForwardPropsEmits } from 'reka-ui';
import { ChevronRightIcon } from '@lucide/vue';
defineOptions({
  inheritAttrs: false,
});

const attrs = useAttrs();

const delegatedAttrs = () => {
  return Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'class'));
};

const props = defineProps<TreeItemProps<Record<string, any>>>();
const emits = defineEmits<TreeItemEmits<Record<string, any>>>();
const forwarded = useForwardPropsEmits(props, emits);

interface TreeItemSlotProps {
  isExpanded: boolean;
  isSelected: boolean;
  isIndeterminate: boolean | undefined;
  isDisabled: boolean;
  handleSelect: () => void;
  handleToggle: () => void;
}

defineSlots<{
  /** The label of the row. */
  default?: (props: TreeItemSlotProps) => unknown;
  /** An icon between the chevron and the label, for example a file or folder icon. */
  icon?: (props: TreeItemSlotProps) => unknown;
  /** Replaces the chevron of items that have children. */
  chevron?: (props: TreeItemSlotProps) => unknown;
}>();
</script>

<template>
  <TreeItem
    v-slot="slotProps"
    data-slot="tree-item"
    v-bind="{ ...forwarded, ...delegatedAttrs() }"
    :style="{ '--tree-level': props.level }"
    class="sigma-ui-tree-item"
    :class="[$attrs.class]"
  >
    <span
      data-slot="tree-item-chevron"
      aria-hidden="true"
      class="sigma-ui-tree-item-chevron"
      @click.stop="slotProps.handleToggle()"
    >
      <slot
        name="chevron"
        v-bind="slotProps"
      >
        <ChevronRightIcon class="sigma-ui-tree-item-chevron-icon" />
      </slot>
    </span>
    <span
      v-if="$slots.icon"
      data-slot="tree-item-icon"
      class="sigma-ui-tree-item-icon"
    >
      <slot
        name="icon"
        v-bind="slotProps"
      />
    </span>
    <span
      data-slot="tree-item-label"
      class="sigma-ui-tree-item-label"
    >
      <slot v-bind="slotProps" />
    </span>
  </TreeItem>
</template>

<style>
@layer base, components;

@layer components {
  .sigma-ui-tree-item {
    display: flex;
    align-items: center;
    padding-block: calc(var(--spacing) * 1.5);
    padding-inline: calc(var(--spacing) * 2 + (var(--tree-level) - 1) * 1rem) calc(var(--spacing) * 2);
    border-radius: var(--radius-md);
    cursor: default;
    gap: calc(var(--spacing) * 1);
    outline: none;
    user-select: none;
  }

  .sigma-ui-tree-item:hover {
    background-color: color-mix(in oklab, var(--accent) 60%, transparent);
  }

  .sigma-ui-tree-item:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: -2px;
  }

  .sigma-ui-tree-item[data-selected] {
    background-color: var(--accent);
    color: var(--accent-foreground);
  }

  .sigma-ui-tree-item[data-disabled] {
    opacity: 0.5;
    pointer-events: none;
  }

  .sigma-ui-tree-item-chevron {
    display: flex;
    width: calc(var(--spacing) * 4);
    height: calc(var(--spacing) * 4);
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    color: var(--muted-foreground);
    visibility: hidden;
  }

  .sigma-ui-tree-item[aria-expanded] > .sigma-ui-tree-item-chevron {
    visibility: visible;
  }

  .sigma-ui-tree-item-chevron-icon {
    width: calc(var(--spacing) * 4);
    height: calc(var(--spacing) * 4);
    transition: transform 150ms ease;
  }

  .sigma-ui-tree-item[data-expanded] .sigma-ui-tree-item-chevron-icon {
    transform: rotate(90deg);
  }

  .sigma-ui-tree-item:dir(rtl) .sigma-ui-tree-item-chevron-icon {
    transform: scaleX(-1);
  }

  .sigma-ui-tree-item[data-expanded]:dir(rtl) .sigma-ui-tree-item-chevron-icon {
    transform: scaleX(-1) rotate(90deg);
  }

  .sigma-ui-tree-item-icon {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    color: var(--muted-foreground);
  }

  .sigma-ui-tree-item-icon svg {
    width: calc(var(--spacing) * 4);
    height: calc(var(--spacing) * 4);
  }

  .sigma-ui-tree-item-label {
    min-width: 0;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
