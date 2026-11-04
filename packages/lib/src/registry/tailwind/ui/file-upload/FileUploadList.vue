<script setup lang="ts">
import { useAttrs } from 'vue';

import { injectFileUploadContext } from '@ui/registry/shared/ui/file-upload/file-upload-state';
import { cn } from '@ui/utils';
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
    :class="cn('m-0 flex list-none flex-col gap-2 p-0', $attrs.class ?? '')"
  >
    <slot :files="context.files.value" />
  </ul>
</template>
