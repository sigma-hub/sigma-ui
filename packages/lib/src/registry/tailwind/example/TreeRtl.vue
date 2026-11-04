<script setup lang="ts">
import { ref } from 'vue';
import { FileIcon, FolderIcon, FolderOpenIcon } from '@lucide/vue';
import { Tree, TreeItem } from '@ui/registry/tailwind/ui/tree';

interface FileNode {
  id: string;
  name: string;
  children?: FileNode[];
}

const items: FileNode[] = [
  {
    id: 'documents',
    name: 'المستندات',
    children: [
      { id: 'documents/report', name: 'التقرير السنوي.pdf' },
      { id: 'documents/notes', name: 'ملاحظات.txt' },
    ],
  },
  {
    id: 'pictures',
    name: 'الصور',
    children: [
      { id: 'pictures/trip', name: 'الرحلة.png' },
    ],
  },
  { id: 'readme', name: 'اقرأني.md' },
];

const selected = ref<FileNode>();
</script>

<template>
  <Tree
    v-slot="{ flattenItems }"
    v-model="selected"
    dir="rtl"
    :items="items"
    :get-key="(item: FileNode) => item.id"
    :default-expanded="['documents']"
    aria-label="الملفات"
    class="max-w-xs rounded-lg border p-2"
  >
    <TreeItem
      v-for="item in flattenItems"
      :key="item._id"
      v-bind="item.bind"
    >
      <template #icon="{ isExpanded }">
        <component
          :is="isExpanded ? FolderOpenIcon : FolderIcon"
          v-if="item.hasChildren"
        />
        <FileIcon v-else />
      </template>
      {{ item.value.name }}
    </TreeItem>
  </Tree>
</template>
