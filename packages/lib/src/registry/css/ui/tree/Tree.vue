<script setup lang="ts" generic="T extends Record<string, any>, U extends Record<string, any> = T, M extends boolean = false">
import { useAttrs } from 'vue';

import { type FlattenedItem, TreeRoot, type TreeRootEmits, type TreeRootProps, useForwardPropsEmits } from 'reka-ui';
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
    class="sigma-ui-tree"
    :class="[$attrs.class]"
  >
    <slot v-bind="(slotProps as unknown as TreeSlotProps)" />
  </TreeRoot>
</template>

<style>
@layer base, components;

@layer components {
  .sigma-ui-tree {
    display: flex;
    flex-direction: column;
    padding: 0;
    margin: 0;
    font-size: 0.875rem;
    gap: calc(var(--spacing) * 0.5);
    line-height: 1.25rem;
    list-style: none;
  }
}
</style>
