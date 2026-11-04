<script setup lang="ts">
import { ref } from 'vue';
import { FileIcon, FolderIcon, FolderOpenIcon } from '@lucide/vue';
import { Tree, TreeItem } from '@ui/registry/css/ui/tree';

interface FileNode {
  id: string;
  name: string;
  children?: FileNode[];
  disabled?: boolean;
}

const items: FileNode[] = [
  {
    id: 'src',
    name: 'src',
    children: [
      {
        id: 'src/components',
        name: 'components',
        children: [
          { id: 'src/components/Button.vue', name: 'Button.vue' },
          { id: 'src/components/Dialog.vue', name: 'Dialog.vue' },
          { id: 'src/components/Tree.vue', name: 'Tree.vue' },
        ],
      },
      {
        id: 'src/composables',
        name: 'composables',
        children: [
          { id: 'src/composables/useTheme.ts', name: 'useTheme.ts' },
        ],
      },
      { id: 'src/App.vue', name: 'App.vue' },
      { id: 'src/main.ts', name: 'main.ts' },
    ],
  },
  {
    id: 'public',
    name: 'public',
    children: [
      { id: 'public/favicon.svg', name: 'favicon.svg' },
    ],
  },
  { id: 'package.json', name: 'package.json' },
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
    :default-expanded="['src', 'src/components']"
    aria-label="Project files"
    class="example-sigma-ui-tree"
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

<style>
@layer base, components;

@layer components {
  .example-sigma-ui-tree {
    max-width: 20rem;
    padding: calc(var(--spacing) * 2);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
  }
}
</style>
