// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
import type { Component } from 'vue';
import { mount } from '@vue/test-utils';
import * as cssTree from '@ui/registry/css/ui/tree';
import * as tailwindTree from '@ui/registry/tailwind/ui/tree';

const styles = [
  ['css', cssTree],
  ['tailwind', tailwindTree],
] as const;

interface Node {
  id: string;
  name: string;
  children?: Node[];
}

const items: Node[] = [
  { id: 'src', name: 'src', children: [{ id: 'src/main.ts', name: 'main.ts' }, { id: 'src/App.vue', name: 'App.vue' }] },
  { id: 'readme', name: 'README.md' },
];

afterEach(() => {
  document.body.innerHTML = '';
});

function mountTree(ui: typeof cssTree, treeProps: Record<string, unknown> = {}, itemProps: (node: Node) => Record<string, unknown> = () => ({}), itemSlots: Record<string, () => unknown> = {}) {
  const Tree = ui.Tree as Component;
  const TreeItem = ui.TreeItem as Component;
  const selected = ref<unknown>(treeProps.multiple ? [] : undefined);
  const expanded = ref<string[]>(['src']);
  const wrapper = mount(defineComponent({
    setup: () => () => h(Tree, {
      'items': items,
      'getKey': (node: Node) => node.id,
      'modelValue': selected.value,
      'onUpdate:modelValue': (value: unknown) => {
        selected.value = value;
      },
      'expanded': expanded.value,
      'onUpdate:expanded': (value: string[]) => {
        expanded.value = value;
      },
      'aria-label': 'Files',
      'class': 'custom-class',
      ...treeProps,
    }, {
      default: ({ flattenItems }: { flattenItems: { _id: string; value: Node; bind: Record<string, unknown> }[] }) => flattenItems.map(item => h(TreeItem, { key: item._id, ...item.bind, ...itemProps(item.value) }, {
        default: () => item.value.name,
        ...itemSlots,
      })),
    }),
  }), { attachTo: document.body });

  return { wrapper, selected, expanded };
}

describe.each(styles)('%s Tree', (_style, ui) => {
  it('renders a tree with the data-slot and merges the class', () => {
    const { wrapper } = mountTree(ui);
    const tree = wrapper.get('[role="tree"]');

    expect(tree.attributes('data-slot')).toBe('tree');
    expect(tree.classes()).toContain('custom-class');
    expect(tree.attributes('aria-label')).toBe('Files');
  });

  it('shows the children of expanded items only', () => {
    const { wrapper } = mountTree(ui);
    const rows = wrapper.findAll('[role="treeitem"]');

    expect(rows.map(row => row.text())).toEqual(['src', 'main.ts', 'App.vue', 'README.md']);
    expect(rows[0].attributes('aria-expanded')).toBe('true');
    expect(rows[3].attributes('aria-expanded')).toBeUndefined();
  });

  it('indents nested rows with the tree level', () => {
    const { wrapper } = mountTree(ui);
    const rows = wrapper.findAll('[data-slot="tree-item"]');

    expect(rows[0].attributes('style')).toContain('--tree-level: 1');
    expect(rows[1].attributes('style')).toContain('--tree-level: 2');
  });

  it('collapses an item when its chevron is clicked, without selecting it', async () => {
    const { wrapper, selected, expanded } = mountTree(ui);

    await wrapper.get('[data-slot="tree-item-chevron"]').trigger('click');
    await nextTick();

    expect(expanded.value).toEqual([]);
    expect(selected.value).toBeUndefined();
    expect(wrapper.findAll('[role="treeitem"]')).toHaveLength(2);
  });

  it('selects an item on click and marks it selected', async () => {
    const { wrapper, selected } = mountTree(ui);

    await wrapper.findAll('[role="treeitem"]')[3].trigger('click');

    expect(selected.value).toEqual(items[1]);
    expect(wrapper.findAll('[role="treeitem"]')[3].attributes('data-selected')).toBe('');
  });

  it('keeps several selected items with multiple', async () => {
    const { wrapper, selected } = mountTree(ui, { multiple: true, selectionBehavior: 'toggle' });
    const rows = wrapper.findAll('[role="treeitem"]');

    await rows[1].trigger('click');
    await rows[3].trigger('click');

    expect((selected.value as Node[]).map(node => node.id)).toEqual(['src/main.ts', 'readme']);
    expect(wrapper.get('[role="tree"]').attributes('aria-multiselectable')).toBe('true');
  });

  it('collapses with ArrowLeft and expands with ArrowRight', async () => {
    const { wrapper, expanded } = mountTree(ui);
    const first = wrapper.findAll('[role="treeitem"]')[0];

    (first.element as HTMLElement).focus();
    await first.trigger('keydown', { key: 'ArrowLeft' });
    expect(expanded.value).toEqual([]);

    await wrapper.findAll('[role="treeitem"]')[0].trigger('keydown', { key: 'ArrowRight' });
    expect(expanded.value).toEqual(['src']);
  });

  it('flips the arrow keys when dir is rtl', async () => {
    const { wrapper, expanded } = mountTree(ui, { dir: 'rtl' });
    const first = wrapper.findAll('[role="treeitem"]')[0];

    (first.element as HTMLElement).focus();
    await first.trigger('keydown', { key: 'ArrowRight' });

    expect(expanded.value).toEqual([]);
  });

  it('does not select a disabled item', async () => {
    const { wrapper, selected } = mountTree(ui, {}, node => ({ disabled: node.id === 'readme' }));
    const row = wrapper.findAll('[role="treeitem"]')[3];

    await row.trigger('click');

    expect(row.attributes('data-disabled')).toBe('');
    expect(selected.value).toBeUndefined();
  });

  it('renders the icon slot with the row state and the chevron slot', () => {
    const { wrapper } = mountTree(ui, {}, () => ({}), {
      icon: () => h('i', { 'data-testid': 'icon' }),
      chevron: () => h('b', { 'data-testid': 'chevron' }),
    });

    expect(wrapper.findAll('[data-slot="tree-item-icon"]')).toHaveLength(4);
    expect(wrapper.findAll('[data-testid="icon"]')).toHaveLength(4);
    expect(wrapper.findAll('[data-slot="tree-item-chevron"] [data-testid="chevron"]')).toHaveLength(4);
  });

  it('omits the icon wrapper without an icon slot', () => {
    const { wrapper } = mountTree(ui);

    expect(wrapper.find('[data-slot="tree-item-icon"]').exists()).toBe(false);
  });
});
