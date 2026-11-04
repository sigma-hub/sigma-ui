<script setup lang="ts">
import { useAttrs } from 'vue';

import { Button, type ButtonVariants } from '@ui/registry/tailwind/ui/button';
import { injectFileUploadContext } from '@ui/registry/shared/ui/file-upload/file-upload-state';
defineOptions({
  inheritAttrs: false,
});

const attrs = useAttrs();

const delegatedAttrs = () => {
  return Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'class'));
};

withDefaults(defineProps<{
  /** Visual style of the button. */
  variant?: ButtonVariants['variant'];
  /** Size of the button. */
  size?: ButtonVariants['size'];
}>(), {
  variant: 'outline',
  size: 'default',
});

defineSlots<{
  /** The label of the button. */
  default?: () => unknown;
}>();

const context = injectFileUploadContext();
</script>

<template>
  <Button
    data-slot="file-upload-trigger"
    type="button"
    v-bind="delegatedAttrs()"
    :variant="variant"
    :size="size"
    :disabled="context.disabled.value"
    :class="$attrs.class"
    @click="context.open()"
  >
    <slot>
      Choose files
    </slot>
  </Button>
</template>
