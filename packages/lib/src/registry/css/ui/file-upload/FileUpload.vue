<script setup lang="ts">
import { type Ref, ref, toRef, useAttrs, useId } from 'vue';

import { useVModel } from '@vueuse/core';
import {
  type FileRejection,
  type FileRejectionFormatter,
  provideFileUploadContext,
  validateFiles,
} from '@ui/registry/shared/ui/file-upload/file-upload-state';
defineOptions({
  inheritAttrs: false,
});

const attrs = useAttrs();

const delegatedAttrs = () => {
  return Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'class'));
};

const props = withDefaults(defineProps<{
  /** The added files. Use with `v-model`. */
  modelValue?: File[];
  /** The files when first rendered, for an uncontrolled upload. */
  defaultValue?: File[];
  /** Accepted files, written like the `accept` attribute of a file input: `image/*,.pdf`. */
  accept?: string;
  /** Whether more than one file can be added. Without it, a new file replaces the current one. */
  multiple?: boolean;
  /** The most files that can be added. Only used with `multiple`. */
  maxFiles?: number;
  /** The largest size of a file, in bytes. */
  maxSize?: number;
  disabled?: boolean;
  /** Builds the error message of a rejected file. */
  formatMessage?: FileRejectionFormatter;
}>(), {
  modelValue: undefined,
  defaultValue: () => [],
  accept: undefined,
  multiple: false,
  maxFiles: undefined,
  maxSize: undefined,
  disabled: false,
  formatMessage: undefined,
});

const emits = defineEmits<{
  /** Emitted when files are added or removed. */
  'update:modelValue': [files: File[]];
  /** Emitted with the files that failed validation. */
  'reject': [rejections: FileRejection[]];
}>();

defineSlots<{
  /** The dropzone, the file list, and the errors. */
  default?: (props: {
    files: File[];
    errors: FileRejection[];
    dragging: boolean;
    open: () => void;
    remove: (file: File) => void;
    clear: () => void;
  }) => unknown;
}>();

const files = useVModel(props, 'modelValue', emits, {
  passive: true,
  defaultValue: props.defaultValue,
}) as unknown as Ref<File[]>;
const errors = ref<FileRejection[]>([]);
const dragging = ref(false);
const inputRef = ref<HTMLInputElement>();

function open() {
  if (!props.disabled) {
    inputRef.value?.click();
  }
}

function addFiles(incoming: File[]) {
  if (props.disabled || incoming.length === 0) {
    return;
  }

  const result = validateFiles(incoming, {
    multiple: props.multiple,
    current: files.value,
    accept: props.accept,
    maxSize: props.maxSize,
    maxFiles: props.maxFiles,
    formatMessage: props.formatMessage,
  });

  errors.value = result.rejections;

  if (result.changed) {
    files.value = result.files;
  }

  if (result.rejections.length > 0) {
    emits('reject', result.rejections);
  }
}

function remove(file: File) {
  files.value = files.value.filter(item => item !== file);
  errors.value = [];
}

function clear() {
  files.value = [];
  errors.value = [];
}

function onInputChange(event: Event) {
  const input = event.target as HTMLInputElement;

  addFiles(Array.from(input.files ?? []));
  input.value = '';
}

provideFileUploadContext({
  files,
  errors,
  dragging,
  disabled: toRef(props, 'disabled'),
  multiple: toRef(props, 'multiple'),
  errorsId: `file-upload-errors-${useId()}`,
  errorsMounted: ref(0),
  open,
  addFiles,
  remove,
  clear,
  clearErrors: () => {
    errors.value = [];
  },
  setDragging: (value) => {
    dragging.value = value;
  },
});
</script>

<template>
  <div
    data-slot="file-upload"
    v-bind="delegatedAttrs()"
    :data-disabled="props.disabled || undefined"
    :data-dragging="dragging || undefined"
    :data-invalid="errors.length > 0 || undefined"
    class="sigma-ui-file-upload"
    :class="[$attrs.class]"
  >
    <input
      ref="inputRef"
      type="file"
      tabindex="-1"
      aria-hidden="true"
      hidden
      :accept="props.accept"
      :multiple="props.multiple"
      :disabled="props.disabled"
      @change="onInputChange"
    >
    <slot
      :files="files"
      :errors="errors"
      :dragging="dragging"
      :open="open"
      :remove="remove"
      :clear="clear"
    />
  </div>
</template>

<style>
@layer base, components;

@layer components {
  .sigma-ui-file-upload {
    display: flex;
    width: 100%;
    flex-direction: column;
    gap: calc(var(--spacing) * 3);
  }
}
</style>
