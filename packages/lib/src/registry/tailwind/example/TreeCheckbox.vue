<script setup lang="ts">
import { CheckIcon, MinusIcon } from '@lucide/vue';
import { ref } from 'vue';
import { Checkbox } from '@ui/registry/tailwind/ui/checkbox';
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
  <Tree
    v-slot="{ flattenItems }"
    v-model="selected"
    multiple
    propagate-select
    bubble-select
    selection-behavior="toggle"
    :items="items"
    :get-key="(item: FileNode) => item.id"
    :default-expanded="['src', 'src/components']"
    aria-label="Files to include"
    class="max-w-xs rounded-lg border p-2"
  >
    <TreeItem
      v-for="item in flattenItems"
      :key="item._id"
      v-bind="item.bind"
    >
      <template #default="{ isSelected, isIndeterminate, handleSelect }">
        <span class="flex items-center gap-2">
          <Checkbox
            :model-value="isIndeterminate ? 'indeterminate' : isSelected"
            tabindex="-1"
            :aria-label="`Select ${item.value.name}`"
            @click.stop
            @update:model-value="handleSelect()"
          >
            <MinusIcon
              v-if="isIndeterminate"
              class="h-4 w-4"
            />
            <CheckIcon
              v-else
              class="h-4 w-4"
            />
          </Checkbox>
          {{ item.value.name }}
        </span>
      </template>
    </TreeItem>
  </Tree>
</template>
