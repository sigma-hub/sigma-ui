<script setup lang="ts" generic="T extends Record<string, any>, U extends Record<string, any> = T, M extends boolean = false">
import { useAttrs } from 'vue';

import { type FlattenedItem, TreeRoot, type TreeRootEmits, type TreeRootProps, useForwardPropsEmits } from 'reka-ui';
import { cn } from '@ui/utils';
defineOptions({
  inheritAttrs: false,
});

const attrs = useAttrs();

const delegatedAttrs = () => {
  return Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'class'));
};

const props = defineProps<TreeRootProps<T, U, M>>();
const emits = defineEmits<TreeRootEmits<T, M>>();
const forwarded = useForwardPropsEmits(props, emits);

interface TreeSlotProps {
  flattenItems: FlattenedItem<T>[];
  modelValue: unknown;
  expanded: string[];
}

defineSlots<{
  /**
   * The rows. Render a `TreeItem` for every entry of `flattenItems`. The list is flat and already
   * skips the children of collapsed items.
   */
  default?: (props: TreeSlotProps) => unknown;
}>();
</script>

<template>
  <TreeRoot
    v-slot="slotProps"
    data-slot="tree"
    v-bind="({ ...forwarded, ...delegatedAttrs() } as unknown as TreeRootProps<Record<string, any>, Record<string, any>, boolean>)"
    :class="cn('m-0 flex list-none flex-col gap-0.5 p-0 text-sm', $attrs.class ?? '')"
  >
    <slot v-bind="(slotProps as unknown as TreeSlotProps)" />
  </TreeRoot>
</template>
