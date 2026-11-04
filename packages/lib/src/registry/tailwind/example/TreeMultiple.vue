<script setup lang="ts">
import { ref } from 'vue';
import { FileIcon, FolderIcon, FolderOpenIcon } from '@lucide/vue';
import { Tree, TreeItem } from '@ui/registry/tailwind/ui/tree';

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
  <div class="flex max-w-xs flex-col gap-3">
    <Tree
      v-slot="{ flattenItems }"
      v-model="selected"
      multiple
      :items="items"
      :get-key="(item: FileNode) => item.id"
      :default-expanded="['src', 'src/components']"
      aria-label="Project files"
      class="rounded-lg border p-2"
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
    <p class="text-sm text-muted-foreground">
      {{ selected.length }} selected. Hold <kbd>Ctrl</kbd> or <kbd>Shift</kbd> to select several rows.
    </p>
  </div>
</template>
