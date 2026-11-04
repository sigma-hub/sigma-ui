---
title: File Upload
description: A dropzone and a file list for choosing files, with validation. It does not upload anything.
source: file-upload
label: Beta
---

## Preview

<ComponentPreview name="FileUpload" />

## Installation

<ComponentInstall name="file-upload" />

## Usage

```vue
<script setup lang="ts">
import { ref } from 'vue';
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadErrors,
  FileUploadItem,
  FileUploadList,
} from '@/components/ui/file-upload';

const files = ref<File[]>([]);
</script>

<template>
  <FileUpload
    v-model="files"
    multiple
    accept="image/*"
    :max-files="5"
    :max-size="5 * 1024 * 1024"
  >
    <FileUploadDropzone>
      Drag images here, or click to browse
    </FileUploadDropzone>
    <FileUploadErrors />
    <FileUploadList>
      <FileUploadItem
        v-for="file in files"
        :key="`${file.name}-${file.lastModified}`"
        :file="file"
        preview
      />
    </FileUploadList>
  </FileUpload>
</template>
```

- `v-model` is an array of `File`. The component only holds the files the user chose. It makes no network requests, so you send them with `fetch`, `XMLHttpRequest`, or your own client. Watch `v-model` or listen to `update:modelValue` to start an upload.
- `accept` is written like the `accept` attribute of a file input: extensions (`.pdf`), MIME types (`application/pdf`), and wildcards (`image/*`), separated by commas.
- `multiple` lets the user add more than one file. Without it, a new file replaces the current one. `maxFiles` limits the total, and `maxSize` limits each file, in bytes.
- A file that fails validation is not added. `FileUploadErrors` lists the messages, and the dropzone shows the destructive border until the next selection. The `reject` event gives the same rejections as `{ file, code, message }`, where `code` is `file-invalid-type`, `file-too-large`, or `too-many-files`. Pass `format-message` to write your own messages, for example to translate them.
- The dropzone is a focusable button. <kbd>Enter</kbd> and <kbd>Space</kbd> open the file picker, and files can be dragged onto it. Use `FileUploadTrigger` for a plain button instead, or as well.
- `FileUploadItem` shows the name, the size, and a remove button. Add `preview` for a thumbnail of image files. The object URL is revoked when the item is removed or unmounted.
- Pass `progress` (0 to 100) to `FileUploadItem` to show a progress bar, and `error` to show a failed upload.
- The `FileUploadItem` slots `icon`, `default`, and `action` replace the thumbnail, the text, and the remove button.

`formatFileSize`, `isFileAccepted`, and `validateFiles` are exported next to the components, if you need the same checks on the server or in your own UI.

### Related

- [Input](./input), for a plain `type="file"` field
- [Progress](./progress)

## Examples

### Multiple files with previews

<ComponentPreview name="FileUploadMultiple" size="lg" />

### Validation

Only PDF, PNG, and JPG files, up to 3 files and 2 MB each. Drop something else to see the errors.

<ComponentPreview name="FileUploadValidation" size="lg" />

### Progress

The example fakes the progress of an upload. In your app, set `progress` from the events of your own request.

<ComponentPreview name="FileUploadProgress" size="lg" />

### Button

<ComponentPreview name="FileUploadButton" />

### Disabled

<ComponentPreview name="FileUploadDisabled" />

## API Reference

<!-- @include: @/content/meta/file-upload.md -->

## Accessibility

The hidden file input is not in the tab order. The dropzone has the `button` role and is the one tab stop, so the picker is reachable by keyboard and by screen reader. Validation messages use `role="alert"`, so they are announced when they appear. The remove button of each item is labeled with the file name, and the progress bar has the file name as its label.

| Key | Description |
| --- | --- |
| <kbd>Enter</kbd> or <kbd>Space</kbd> | On the dropzone or the trigger, opens the file picker. |
| <kbd>Tab</kbd> | Moves between the dropzone and the remove buttons. |
