<script setup lang="ts">
import { ref } from 'vue';
import { FileIcon, FolderIcon, FolderOpenIcon } from '@lucide/vue';
import { Tree, TreeItem } from '@ui/registry/css/ui/tree';

interface FileNode {
  id: string;
  name: string;
  disabled?: boolean;
  children?: FileNode[];
}

const items: FileNode[] = [
  {
    id: 'src',
    name: 'src',
    children: [
      { id: 'src/App.vue', name: 'App.vue' },
      { id: 'src/legacy.ts', name: 'legacy.ts', disabled: true },
    ],
  },
  {
    id: 'vendor',
    name: 'vendor (locked)',
    disabled: true,
    children: [
      { id: 'vendor/lib.js', name: 'lib.js' },
    ],
  },
  { id: 'README.md', name: 'README.md' },
];

const selected = ref<FileNode>();
</script>

<template>
  <Tree
    v-slot="{ flattenItems }"
    v-model="selected"
    :items="items"
    :get-key="(item: FileNode) => item.id"
    :default-expanded="['src']"
    aria-label="Files"
    class="example-sigma-ui-tree-disabled"
  >
    <TreeItem
      v-for="item in flattenItems"
      :key="item._id"
      v-bind="item.bind"
      :disabled="item.value.disabled"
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

<style>
@layer base, components;

@layer components {
  .example-sigma-ui-tree-disabled {
    max-width: 20rem;
    padding: calc(var(--spacing) * 2);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
  }
}
</style>
