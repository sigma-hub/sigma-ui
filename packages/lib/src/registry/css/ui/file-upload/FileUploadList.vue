<script setup lang="ts">
import { useAttrs } from 'vue';

import { injectFileUploadContext } from '@ui/registry/shared/ui/file-upload/file-upload-state';
defineOptions({
  inheritAttrs: false,
});

const attrs = useAttrs();

const delegatedAttrs = () => {
  return Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'class'));
};

defineSlots<{
  /** The items. Defaults to a `FileUploadItem` for every added file. */
  default?: (props: { files: File[] }) => unknown;
}>();

const context = injectFileUploadContext();
</script>

<template>
  <ul
    v-if="context.files.value.length > 0"
    data-slot="file-upload-list"
    role="list"
    v-bind="delegatedAttrs()"
    class="sigma-ui-file-upload-list"
    :class="[$attrs.class]"
  >
    <slot :files="context.files.value" />
  </ul>
</template>

<style>
@layer base, components;

@layer components {
  .sigma-ui-file-upload-list {
    display: flex;
    flex-direction: column;
    padding: 0;
    margin: 0;
    gap: calc(var(--spacing) * 2);
    list-style: none;
  }
}
</style>
