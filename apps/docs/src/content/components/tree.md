---
title: Tree
description: A list of items that can be expanded, collapsed, and selected, such as a file tree.
source: tree
primitive: https://reka-ui.com/docs/components/tree
label: Beta
---

## Preview

<ComponentPreview name="Tree" size="lg" />

## Installation

<ComponentInstall name="tree" />

## Usage

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Tree, TreeItem } from '@/components/ui/tree';

interface Node {
  id: string;
  name: string;
  children?: Node[];
}

const items: Node[] = [
  { id: 'src', name: 'src', children: [{ id: 'src/main.ts', name: 'main.ts' }] },
  { id: 'package.json', name: 'package.json' },
];

const selected = ref<Node>();
</script>

<template>
  <Tree
    v-slot="{ flattenItems }"
    v-model="selected"
    :items="items"
    :get-key="(item: Node) => item.id"
  >
    <TreeItem
      v-for="item in flattenItems"
      :key="item._id"
      v-bind="item.bind"
    >
      {{ item.value.name }}
    </TreeItem>
  </Tree>
</template>
```

- `items` is a nested list. `getKey` returns a unique string for each item, and `getChildren` (optional) returns its children. By default it reads the `children` field.
- The tree hands you a flat list of the visible rows through the default slot. Render a `TreeItem` for each one and spread `item.bind` on it. This is also what makes the tree fast to navigate by keyboard: every row is a sibling.
- `v-model` holds the selected item, or an array of items with `multiple`. `v-model:expanded` and `default-expanded` hold the keys of the expanded items.
- The chevron only shows on items that have children. Clicking it toggles the item without selecting it.
- Use the `icon` slot of `TreeItem` for a file or folder icon. It receives `isExpanded`, `isSelected`, and the other row state, so a folder can swap between open and closed icons.
- Indentation and the chevron use logical properties, so the tree flips with `dir="rtl"` (or a `dir="rtl"` ancestor) without extra work.

### Large trees

This Tree renders every visible row. For very long lists (thousands of rows), Reka UI offers a `TreeVirtualizer`. It is not wrapped here yet.

### Related

- [Accordion](./accordion), for a flat list of collapsible sections
- [Sidebar](./sidebar), for app navigation

## Examples

### Multiple selection

<ComponentPreview name="TreeMultiple" size="lg" />

### Checkboxes

Combine `multiple`, `propagate-select`, and `bubble-select`. Selecting a folder selects everything inside it, and a folder shows the indeterminate state when only some of its children are selected.

<ComponentPreview name="TreeCheckbox" size="lg" />

### Custom item

<ComponentPreview name="TreeCustomItem" size="lg" />

### Disabled

Pass `disabled` to a `TreeItem`, or to the whole `Tree`.

<ComponentPreview name="TreeDisabled" />

### RTL

<ComponentPreview name="TreeRtl" size="lg" />

## API Reference

<!-- @include: @/content/meta/tree.md -->

## Accessibility

The tree follows the [WAI-ARIA tree pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/). Items have the `treeitem` role, and items with children expose `aria-expanded`. Give the tree an accessible name with `aria-label` or `aria-labelledby`.

| Key | Description |
| --- | --- |
| <kbd>ArrowDown</kbd> or <kbd>ArrowUp</kbd> | Moves focus to the next or previous visible item. |
| <kbd>ArrowRight</kbd> | Expands a collapsed item. On an expanded item, moves to its first child. In RTL, <kbd>ArrowLeft</kbd>. |
| <kbd>ArrowLeft</kbd> | Collapses an expanded item. On a collapsed item, moves to its parent. In RTL, <kbd>ArrowRight</kbd>. |
| <kbd>Enter</kbd> or <kbd>Space</kbd> | Selects the focused item. |
| <kbd>Home</kbd> or <kbd>End</kbd> | Moves focus to the first or last visible item. |
| <kbd>Shift</kbd> + <kbd>ArrowDown</kbd> or <kbd>ArrowUp</kbd> | With `multiple`, extends the selection. |
| <kbd>Ctrl</kbd> + <kbd>A</kbd> | With `multiple`, selects all visible items. |
