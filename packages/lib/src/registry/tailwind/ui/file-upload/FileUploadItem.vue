<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useAttrs, watch } from 'vue';

import { FileIcon, XIcon } from '@lucide/vue';
import { Button } from '@ui/registry/tailwind/ui/button';
import { Progress } from '@ui/registry/tailwind/ui/progress';
import { formatFileSize, injectFileUploadContext } from '@ui/registry/shared/ui/file-upload/file-upload-state';
import { cn } from '@ui/utils';
defineOptions({
  inheritAttrs: false,
});

const attrs = useAttrs();

const delegatedAttrs = () => {
  return Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'class'));
};

const props = withDefaults(defineProps<{
  /** The file to show. */
  file: File;
  /** Shows a thumbnail for image files. */
  preview?: boolean;
  /** Upload progress from 0 to 100. The bar is hidden when it is not set. */
  progress?: number;
  /** An error to show instead of the size, for example a failed upload. */
  error?: string;
  /** Accessible name of the remove button. */
  removeLabel?: string;
}>(), {
  preview: false,
  progress: undefined,
  error: undefined,
  removeLabel: undefined,
});

defineSlots<{
  /** Replaces the thumbnail or the file icon. */
  icon?: (props: { file: File; previewUrl: string | undefined }) => unknown;
  /** Replaces the name, the size, and the progress bar. */
  default?: (props: { file: File; size: string }) => unknown;
  /** Replaces the remove button. */
  action?: (props: { file: File; remove: () => void }) => unknown;
}>();

const context = injectFileUploadContext();
const previewUrl = ref<string>();

function revokePreview() {
  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value);
    previewUrl.value = undefined;
  }
}

function updatePreview() {
  revokePreview();

  if (props.preview && props.file.type.startsWith('image/')) {
    previewUrl.value = URL.createObjectURL(props.file);
  }
}

onMounted(updatePreview);
watch(() => [props.file, props.preview], updatePreview);
onBeforeUnmount(revokePreview);
</script>

<template>
  <li
    data-slot="file-upload-item"
    v-bind="delegatedAttrs()"
    :data-invalid="props.error ? true : undefined"
    :class="cn('flex items-center gap-3 rounded-lg border border-border p-2 ps-3 text-sm', $attrs.class ?? '')"
  >
    <slot
      name="icon"
      :file="props.file"
      :preview-url="previewUrl"
    >
      <img
        v-if="previewUrl"
        data-slot="file-upload-item-preview"
        :src="previewUrl"
        alt=""
        class="size-10 shrink-0 rounded-md object-cover"
      >
      <span
        v-else
        data-slot="file-upload-item-icon"
        class="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground"
      >
        <FileIcon class="size-5" />
      </span>
    </slot>
    <div
      data-slot="file-upload-item-details"
      class="flex min-w-0 flex-1 flex-col gap-1"
    >
      <slot
        :file="props.file"
        :size="formatFileSize(props.file.size)"
      >
        <span
          data-slot="file-upload-item-name"
          class="truncate font-medium"
        >{{ props.file.name }}</span>
        <span
          v-if="props.error"
          data-slot="file-upload-item-error"
          class="truncate text-xs text-destructive"
        >{{ props.error }}</span>
        <span
          v-else
          data-slot="file-upload-item-size"
          class="text-xs text-muted-foreground"
        >{{ formatFileSize(props.file.size) }}</span>
        <Progress
          v-if="props.progress !== undefined"
          data-slot="file-upload-item-progress"
          :model-value="props.progress"
          :aria-label="`Uploading ${props.file.name}`"
          class="h-1"
        />
      </slot>
    </div>
    <slot
      name="action"
      :file="props.file"
      :remove="() => context.remove(props.file)"
    >
      <Button
        data-slot="file-upload-item-remove"
        type="button"
        variant="ghost"
        size="icon-sm"
        :aria-label="props.removeLabel ?? `Remove ${props.file.name}`"
        @click="context.remove(props.file)"
      >
        <XIcon />
      </Button>
    </slot>
  </li>
</template>
