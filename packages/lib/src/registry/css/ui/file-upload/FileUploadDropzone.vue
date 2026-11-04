<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue';

import { injectFileUploadContext } from '@ui/registry/shared/ui/file-upload/file-upload-state';
defineOptions({
  inheritAttrs: false,
});

const attrs = useAttrs();

const delegatedAttrs = () => {
  return Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'class'));
};

defineSlots<{
  /** The content of the dropzone, for example an icon, a hint, and the limits. */
  default?: (props: { dragging: boolean }) => unknown;
}>();

const context = injectFileUploadContext();
const dragDepth = ref(0);

const describedBy = computed(() => {
  const ids = [attrs['aria-describedby'] as string | undefined];

  if (context.errorsMounted.value > 0 && context.errors.value.length > 0) {
    ids.push(context.errorsId);
  }

  return ids.filter(Boolean).join(' ') || undefined;
});

function hasFiles(event: DragEvent) {
  return Array.from(event.dataTransfer?.types ?? []).includes('Files');
}

function blockDisabledDrop(event: DragEvent) {
  // Stops the browser from opening the dropped file in place of the page.
  event.preventDefault();

  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'none';
  }
}

function onDragEnter(event: DragEvent) {
  if (context.disabled.value || !hasFiles(event)) {
    return;
  }

  dragDepth.value += 1;
  context.setDragging(true);
}

function onDragOver(event: DragEvent) {
  if (!hasFiles(event)) {
    return;
  }

  if (context.disabled.value) {
    blockDisabledDrop(event);
    return;
  }

  event.preventDefault();

  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'copy';
  }
}

function onDragLeave() {
  dragDepth.value = Math.max(0, dragDepth.value - 1);

  if (dragDepth.value === 0) {
    context.setDragging(false);
  }
}

function onDrop(event: DragEvent) {
  dragDepth.value = 0;
  context.setDragging(false);

  if (!hasFiles(event)) {
    return;
  }

  if (context.disabled.value) {
    blockDisabledDrop(event);
    return;
  }

  event.preventDefault();
  context.addFiles(Array.from(event.dataTransfer?.files ?? []));
}

function onKeydown(event: KeyboardEvent) {
  if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    context.open();
  }
}
</script>

<template>
  <div
    data-slot="file-upload-dropzone"
    role="button"
    v-bind="delegatedAttrs()"
    :tabindex="context.disabled.value ? -1 : 0"
    :aria-disabled="context.disabled.value || undefined"
    :aria-describedby="describedBy"
    :data-invalid="context.errors.value.length > 0 || undefined"
    :data-dragging="context.dragging.value || undefined"
    :data-disabled="context.disabled.value || undefined"
    class="sigma-ui-file-upload-dropzone"
    :class="[$attrs.class]"
    @click="context.open()"
    @keydown="onKeydown"
    @dragenter="onDragEnter"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
  >
    <slot :dragging="context.dragging.value" />
  </div>
</template>

<style>
@layer base, components;

@layer components {
  .sigma-ui-file-upload-dropzone {
    display: flex;
    width: 100%;
    min-height: calc(var(--spacing) * 32);
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: calc(var(--spacing) * 6);
    border: 1px dashed var(--border);
    border-radius: var(--radius-lg);
    color: var(--muted-foreground);
    cursor: pointer;
    font-size: 0.875rem;
    gap: calc(var(--spacing) * 2);
    line-height: 1.25rem;
    outline: none;
    text-align: center;
    transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
  }

  .sigma-ui-file-upload-dropzone:hover {
    background-color: color-mix(in oklab, var(--accent) 40%, transparent);
  }

  .sigma-ui-file-upload-dropzone:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }

  .sigma-ui-file-upload-dropzone svg:not([class*='size-']) {
    width: calc(var(--spacing) * 6);
    height: calc(var(--spacing) * 6);
  }

  .sigma-ui-file-upload-dropzone[data-dragging] {
    border-color: var(--primary);
    background-color: var(--accent);
    color: var(--foreground);
  }

  .sigma-ui-file-upload-dropzone[data-invalid] {
    border-color: var(--destructive);
  }

  .sigma-ui-file-upload-dropzone[data-disabled] {
    background-color: transparent;
    cursor: not-allowed;
    opacity: 0.5;
  }
}
</style>
