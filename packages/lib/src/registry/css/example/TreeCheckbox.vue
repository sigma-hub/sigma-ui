<script setup lang="ts">
import { CheckIcon, MinusIcon } from '@lucide/vue';
import { ref } from 'vue';
import { Checkbox } from '@ui/registry/css/ui/checkbox';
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
    class="example-sigma-ui-tree-checkbox"
  >
    <TreeItem
      v-for="item in flattenItems"
      :key="item._id"
      v-bind="item.bind"
    >
      <template #default="{ isSelected, isIndeterminate, handleSelect }">
        <span class="example-sigma-ui-tree-checkbox__row">
          <Checkbox
            :model-value="isIndeterminate ? 'indeterminate' : isSelected"
            tabindex="-1"
            :aria-label="`Select ${item.value.name}`"
            @click.stop
            @update:model-value="handleSelect()"
          >
            <MinusIcon
              v-if="isIndeterminate"
              class="sigma-ui-checkbox__icon"
            />
            <CheckIcon
              v-else
              class="sigma-ui-checkbox__icon"
            />
          </Checkbox>
          {{ item.value.name }}
        </span>
      </template>
    </TreeItem>
  </Tree>
</template>

<style>
@layer base, components;

@layer components {
  .example-sigma-ui-tree-checkbox {
    max-width: 20rem;
    padding: calc(var(--spacing) * 2);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
  }

  .example-sigma-ui-tree-checkbox__row {
    display: flex;
    align-items: center;
    gap: calc(var(--spacing) * 2);
  }
}
</style>
