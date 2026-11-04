<script setup lang="ts">
import { onBeforeUnmount, reactive, ref, watch } from 'vue';
import { UploadIcon } from '@lucide/vue';
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadList,
} from '@ui/registry/tailwind/ui/file-upload';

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
    class="max-w-md"
  >
    <FileUploadDropzone>
      <UploadIcon />
      <p>
        <span class="font-medium text-foreground">Click to upload</span> or drag files here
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
