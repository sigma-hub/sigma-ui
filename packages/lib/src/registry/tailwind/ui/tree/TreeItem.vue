<script setup lang="ts">
import { useAttrs } from 'vue';

import { TreeItem, type TreeItemEmits, type TreeItemProps, useForwardPropsEmits } from 'reka-ui';
import { ChevronRightIcon } from '@lucide/vue';
import { cn } from '@ui/utils';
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
    :class="cn('group/tree-item flex cursor-default items-center gap-1 rounded-md py-1.5 pe-2 ps-[calc(var(--spacing)*2+(var(--tree-level)-1)*1rem)] outline-none select-none hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring data-[selected]:bg-accent data-[selected]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50', $attrs.class ?? '')"
  >
    <span
      data-slot="tree-item-chevron"
      aria-hidden="true"
      class="flex size-4 shrink-0 items-center justify-center text-muted-foreground invisible group-[[aria-expanded]]/tree-item:visible"
      @click.stop="slotProps.handleToggle()"
    >
      <slot
        name="chevron"
        v-bind="slotProps"
      >
        <ChevronRightIcon class="size-4 transition-transform duration-150 group-data-[expanded]/tree-item:rotate-90 rtl:-scale-x-100 rtl:group-data-[expanded]/tree-item:-rotate-90" />
      </slot>
    </span>
    <span
      v-if="$slots.icon"
      data-slot="tree-item-icon"
      class="flex shrink-0 items-center text-muted-foreground [&_svg]:size-4"
    >
      <slot
        name="icon"
        v-bind="slotProps"
      />
    </span>
    <span
      data-slot="tree-item-label"
      class="min-w-0 flex-1 truncate"
    >
      <slot v-bind="slotProps" />
    </span>
  </TreeItem>
</template>
