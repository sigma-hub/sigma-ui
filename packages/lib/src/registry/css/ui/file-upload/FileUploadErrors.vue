<script setup lang="ts">
import { onBeforeUnmount, onMounted, useAttrs } from 'vue';

import { type FileRejection, injectFileUploadContext } from '@ui/registry/shared/ui/file-upload/file-upload-state';
defineOptions({
  inheritAttrs: false,
});

const attrs = useAttrs();

// The id stays ours so the dropzone's aria-describedby can point at it.
const delegatedAttrs = () => {
  return Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'class' && key !== 'id'));
};

defineSlots<{
  /** Replaces the message of one rejected file. */
  default?: (props: { rejection: FileRejection }) => unknown;
}>();

const context = injectFileUploadContext();

onMounted(() => {
  context.errorsMounted.value += 1;
});

onBeforeUnmount(() => {
  context.errorsMounted.value -= 1;
});
</script>

<template>
  <ul
    v-if="context.errors.value.length > 0"
    :id="context.errorsId"
    data-slot="file-upload-errors"
    role="alert"
    v-bind="delegatedAttrs()"
    class="sigma-ui-file-upload-errors"
    :class="[$attrs.class]"
  >
    <li
      v-for="(rejection, index) in context.errors.value"
      :key="`${rejection.file.name}-${index}`"
    >
      <slot :rejection="rejection">
        {{ rejection.message }}
      </slot>
    </li>
  </ul>
</template>

<style>
@layer base, components;

@layer components {
  .sigma-ui-file-upload-errors {
    display: flex;
    flex-direction: column;
    padding: 0;
    margin: 0;
    color: var(--destructive);
    font-size: 0.875rem;
    gap: calc(var(--spacing) * 1);
    line-height: 1.25rem;
    list-style: none;
  }
}
</style>
