<script setup lang="ts">
import { ref } from 'vue';
import { FileIcon, FolderIcon, FolderOpenIcon } from '@lucide/vue';
import { Badge } from '@ui/registry/css/ui/badge';
import { Tree, TreeItem } from '@ui/registry/css/ui/tree';

interface FileNode {
  id: string;
  name: string;
  status?: 'M' | 'A' | 'U';
  children?: FileNode[];
}

const items: FileNode[] = [
  {
    id: 'src',
    name: 'src',
    children: [
      { id: 'src/App.vue', name: 'App.vue', status: 'M' },
      { id: 'src/main.ts', name: 'main.ts' },
      { id: 'src/router.ts', name: 'router.ts', status: 'A' },
    ],
  },
  {
    id: 'docs',
    name: 'docs',
    children: [
      { id: 'docs/guide.md', name: 'guide.md', status: 'U' },
    ],
  },
  { id: 'package.json', name: 'package.json', status: 'M' },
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
    aria-label="Changed files"
    class="example-sigma-ui-tree-custom"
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
      <span class="example-sigma-ui-tree-custom__row">
        {{ item.value.name }}
        <Badge
          v-if="item.value.status"
          variant="secondary"
        >
          {{ item.value.status }}
        </Badge>
      </span>
    </TreeItem>
  </Tree>
</template>

<style>
@layer base, components;

@layer components {
  .example-sigma-ui-tree-custom {
    max-width: 20rem;
    padding: calc(var(--spacing) * 2);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
  }

  .example-sigma-ui-tree-custom__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: calc(var(--spacing) * 2);
  }
}
</style>
