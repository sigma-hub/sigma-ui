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

const selected = ref<FileNode[]>([]);
</script>

<template>
  <div class="example-sigma-ui-tree-multiple">
    <Tree
      v-slot="{ flattenItems }"
      v-model="selected"
      multiple
      :items="items"
      :get-key="(item: FileNode) => item.id"
      :default-expanded="['src', 'src/components']"
      aria-label="Project files"
      class="example-sigma-ui-tree-multiple__tree"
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
    <p class="example-sigma-ui-tree-multiple__hint">
      {{ selected.length }} selected. Hold <kbd>Ctrl</kbd> or <kbd>Shift</kbd> to select several rows.
    </p>
  </div>
</template>

<style>
@layer base, components;

@layer components {
  .example-sigma-ui-tree-multiple {
    display: flex;
    max-width: 20rem;
    flex-direction: column;
    gap: calc(var(--spacing) * 3);
  }

  .example-sigma-ui-tree-multiple__tree {
    padding: calc(var(--spacing) * 2);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
  }

  .example-sigma-ui-tree-multiple__hint {
    margin: 0;
    color: var(--muted-foreground);
    font-size: 0.875rem;
    line-height: 1.25rem;
  }
}
</style>
