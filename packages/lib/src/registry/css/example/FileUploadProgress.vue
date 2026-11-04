<script setup lang="ts">
import { onBeforeUnmount, reactive, ref, watch } from 'vue';
import { UploadIcon } from '@lucide/vue';
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadList,
} from '@ui/registry/css/ui/file-upload';

const files = ref<File[]>([]);
const progress = reactive<Record<string, number>>({});
const timers = new Map<string, ReturnType<typeof setInterval>>();

function getKey(file: File) {
  return `${file.name}-${file.size}-${file.lastModified}`;
}

// The component does not upload anything. This example fakes the progress that a real request would report.
function simulateUpload(file: File) {
  const key = getKey(file);

  progress[key] = 0;
  timers.set(key, setInterval(() => {
    progress[key] = Math.min(100, progress[key] + 10 + Math.random() * 15);

    if (progress[key] >= 100) {
      clearInterval(timers.get(key));
      timers.delete(key);
    }
  }, 300));
}

watch(files, (current) => {
  for (const file of current) {
    if (!(getKey(file) in progress)) {
      simulateUpload(file);
    }
  }
});

onBeforeUnmount(() => {
  timers.forEach(timer => clearInterval(timer));
});
</script>

<template>
  <FileUpload
    v-model="files"
    multiple
    class="example-sigma-ui-file-upload-progress"
  >
    <FileUploadDropzone>
      <UploadIcon />
      <p>
        <span class="example-sigma-ui-file-upload-progress__strong">Click to upload</span> or drag files here
      </p>
    </FileUploadDropzone>
    <FileUploadList>
      <FileUploadItem
        v-for="file in files"
        :key="getKey(file)"
        :file="file"
        :progress="progress[getKey(file)]"
      />
    </FileUploadList>
  </FileUpload>
</template>

<style>
@layer base, components;

@layer components {
  .example-sigma-ui-file-upload-progress {
    max-width: 28rem;
  }

  .example-sigma-ui-file-upload-progress__strong {
    color: var(--foreground);
    font-weight: 500;
  }
}
</style>
