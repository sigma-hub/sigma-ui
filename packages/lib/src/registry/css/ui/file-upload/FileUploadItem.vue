<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useAttrs, watch } from 'vue';

import { FileIcon, XIcon } from '@lucide/vue';
import { Button } from '@ui/registry/css/ui/button';
import { Progress } from '@ui/registry/css/ui/progress';
import { formatFileSize, injectFileUploadContext } from '@ui/registry/shared/ui/file-upload/file-upload-state';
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
    class="sigma-ui-file-upload-item"
    :class="[$attrs.class]"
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
        class="sigma-ui-file-upload-item-preview"
      >
      <span
        v-else
        data-slot="file-upload-item-icon"
        class="sigma-ui-file-upload-item-icon"
      >
        <FileIcon class="sigma-ui-file-upload-item-icon-svg" />
      </span>
    </slot>
    <div
      data-slot="file-upload-item-details"
      class="sigma-ui-file-upload-item-details"
    >
      <slot
        :file="props.file"
        :size="formatFileSize(props.file.size)"
      >
        <span
          data-slot="file-upload-item-name"
          class="sigma-ui-file-upload-item-name"
        >{{ props.file.name }}</span>
        <span
          v-if="props.error"
          data-slot="file-upload-item-error"
          class="sigma-ui-file-upload-item-error"
        >{{ props.error }}</span>
        <span
          v-else
          data-slot="file-upload-item-size"
          class="sigma-ui-file-upload-item-size"
        >{{ formatFileSize(props.file.size) }}</span>
        <Progress
          v-if="props.progress !== undefined"
          data-slot="file-upload-item-progress"
          :model-value="props.progress"
          :aria-label="`Uploading ${props.file.name}`"
          class="sigma-ui-file-upload-item-progress"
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

<style>
@layer base, components;

@layer components {
  .sigma-ui-file-upload-item {
    display: flex;
    align-items: center;
    padding: calc(var(--spacing) * 2);
    padding-inline-start: calc(var(--spacing) * 3);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    font-size: 0.875rem;
    gap: calc(var(--spacing) * 3);
    line-height: 1.25rem;
  }

  .sigma-ui-file-upload-item-preview,
  .sigma-ui-file-upload-item-icon {
    width: calc(var(--spacing) * 10);
    height: calc(var(--spacing) * 10);
    flex-shrink: 0;
    border-radius: var(--radius-md);
  }

  .sigma-ui-file-upload-item-preview {
    object-fit: cover;
  }

  .sigma-ui-file-upload-item-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--muted);
    color: var(--muted-foreground);
  }

  .sigma-ui-file-upload-item-icon-svg {
    width: calc(var(--spacing) * 5);
    height: calc(var(--spacing) * 5);
  }

  .sigma-ui-file-upload-item-details {
    display: flex;
    min-width: 0;
    flex: 1;
    flex-direction: column;
    gap: calc(var(--spacing) * 1);
  }

  .sigma-ui-file-upload-item-name,
  .sigma-ui-file-upload-item-error {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .sigma-ui-file-upload-item-name {
    font-weight: 500;
  }

  .sigma-ui-file-upload-item-error,
  .sigma-ui-file-upload-item-size {
    font-size: 0.75rem;
    line-height: 1rem;
  }

  .sigma-ui-file-upload-item-error {
    color: var(--destructive);
  }

  .sigma-ui-file-upload-item-size {
    color: var(--muted-foreground);
  }

  .sigma-ui-file-upload-item .sigma-ui-file-upload-item-progress {
    height: calc(var(--spacing) * 1);
  }
}
</style>
