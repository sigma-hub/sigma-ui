<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue';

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
    :class="cn('flex min-h-32 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground outline-none transition-colors hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-[dragging]:border-primary data-[dragging]:bg-accent data-[dragging]:text-foreground data-[invalid]:border-destructive data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[disabled]:hover:bg-transparent [&_svg:not([class*=size-])]:size-6', $attrs.class ?? '')"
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
