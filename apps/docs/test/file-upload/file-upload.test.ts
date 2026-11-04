// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
import type { Component } from 'vue';
import { flushPromises, mount } from '@vue/test-utils';
import * as cssFileUpload from '@ui/registry/css/ui/file-upload';
import * as tailwindFileUpload from '@ui/registry/tailwind/ui/file-upload';

const styles = [
  ['css', cssFileUpload],
  ['tailwind', tailwindFileUpload],
] as const;

function createFile(name: string, size = 10, type = '') {
  return new File([new Uint8Array(size)], name, { type, lastModified: 1 });
}

function dropEvent(type: string, files: File[] = []) {
  const event = new Event(type, { bubbles: true, cancelable: true });

  Object.defineProperty(event, 'dataTransfer', { value: { types: ['Files'], files, dropEffect: 'none' } });

  return event;
}

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

function mountUpload(ui: typeof cssFileUpload, rootProps: Record<string, unknown> = {}, withExtras = true) {
  const { FileUpload, FileUploadDropzone, FileUploadErrors, FileUploadItem, FileUploadList, FileUploadTrigger } = ui as unknown as Record<string, Component>;
  const files = ref<File[]>([]);
  const rejected: unknown[][] = [];
  const wrapper = mount(defineComponent({
    setup: () => () => h(FileUpload, {
      'modelValue': files.value,
      'onUpdate:modelValue': (value: File[]) => {
        files.value = value;
      },
      'onReject': (value: unknown[]) => rejected.push(value),
      'class': 'custom-class',
      ...rootProps,
    }, () => [
      h(FileUploadDropzone, null, () => 'Drop files here'),
      h(FileUploadTrigger, null, () => 'Browse'),
      withExtras ? h(FileUploadErrors) : null,
      h(FileUploadList, null, () => files.value.map(file => h(FileUploadItem, { key: file.name, file, preview: true, progress: file.name === 'a.png' ? 40 : undefined }))),
    ]),
  }), { attachTo: document.body });

  return { wrapper, files, rejected };
}

async function chooseFiles(wrapper: ReturnType<typeof mount>, files: File[]) {
  const input = wrapper.get('input[type="file"]');

  Object.defineProperty(input.element, 'files', { value: files, configurable: true });
  await input.trigger('change');
  await flushPromises();
}

describe.each(styles)('%s FileUpload', (_style, ui) => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:preview');
    URL.revokeObjectURL = vi.fn();
  });

  it('renders the parts with their data-slots and merges the class', () => {
    const { wrapper } = mountUpload(ui);

    expect(wrapper.get('[data-slot="file-upload"]').classes()).toContain('custom-class');
    expect(wrapper.find('[data-slot="file-upload-dropzone"]').exists()).toBe(true);
    expect(wrapper.find('[data-slot="file-upload-trigger"]').exists()).toBe(true);
  });

  it('renders a hidden input with the accept and multiple attributes', () => {
    const { wrapper } = mountUpload(ui, { accept: 'image/*', multiple: true });
    const input = wrapper.get('input[type="file"]');

    expect(input.attributes('hidden')).toBeDefined();
    expect(input.attributes('tabindex')).toBe('-1');
    expect(input.attributes('accept')).toBe('image/*');
    expect(input.attributes('multiple')).toBeDefined();
  });

  it('makes the dropzone a keyboard focusable button', () => {
    const { wrapper } = mountUpload(ui);
    const dropzone = wrapper.get('[data-slot="file-upload-dropzone"]');

    expect(dropzone.attributes('role')).toBe('button');
    expect(dropzone.attributes('tabindex')).toBe('0');
  });

  it('opens the file picker on click, Enter, and Space', async () => {
    const { wrapper } = mountUpload(ui);
    const click = vi.spyOn(wrapper.get('input[type="file"]').element as HTMLInputElement, 'click');
    const dropzone = wrapper.get('[data-slot="file-upload-dropzone"]');

    await dropzone.trigger('click');
    await dropzone.trigger('keydown', { key: 'Enter' });
    await dropzone.trigger('keydown', { key: ' ' });
    await dropzone.trigger('keydown', { key: 'a' });
    await wrapper.get('[data-slot="file-upload-trigger"]').trigger('click');

    expect(click).toHaveBeenCalledTimes(4);
  });

  it('adds the chosen files and lists them', async () => {
    const { wrapper, files } = mountUpload(ui, { multiple: true });

    await chooseFiles(wrapper, [createFile('a.txt', 2048), createFile('b.txt')]);

    expect(files.value.map(file => file.name)).toEqual(['a.txt', 'b.txt']);
    expect(wrapper.findAll('[data-slot="file-upload-item"]')).toHaveLength(2);
    expect(wrapper.get('[data-slot="file-upload-item-name"]').text()).toBe('a.txt');
    expect(wrapper.get('[data-slot="file-upload-item-size"]').text()).toBe('2 KB');
  });

  it('adds files dropped on the dropzone and shows the drag state', async () => {
    const { wrapper, files } = mountUpload(ui);
    const dropzone = wrapper.get('[data-slot="file-upload-dropzone"]');

    dropzone.element.dispatchEvent(dropEvent('dragenter'));
    await nextTick();
    expect(dropzone.attributes('data-dragging')).toBe('true');
    expect(wrapper.get('[data-slot="file-upload"]').attributes('data-dragging')).toBe('true');

    dropzone.element.dispatchEvent(dropEvent('drop', [createFile('dropped.txt')]));
    await flushPromises();

    expect(dropzone.attributes('data-dragging')).toBeUndefined();
    expect(files.value.map(file => file.name)).toEqual(['dropped.txt']);
  });

  it('keeps the drag state until the pointer leaves every child', async () => {
    const { wrapper } = mountUpload(ui);
    const dropzone = wrapper.get('[data-slot="file-upload-dropzone"]');

    dropzone.element.dispatchEvent(dropEvent('dragenter'));
    dropzone.element.dispatchEvent(dropEvent('dragenter'));
    dropzone.element.dispatchEvent(dropEvent('dragleave'));
    await nextTick();
    expect(dropzone.attributes('data-dragging')).toBe('true');

    dropzone.element.dispatchEvent(dropEvent('dragleave'));
    await nextTick();
    expect(dropzone.attributes('data-dragging')).toBeUndefined();
  });

  it('ignores a drag that does not carry files', async () => {
    const { wrapper } = mountUpload(ui);
    const dropzone = wrapper.get('[data-slot="file-upload-dropzone"]');
    const event = new Event('dragenter', { bubbles: true });

    Object.defineProperty(event, 'dataTransfer', { value: { types: ['text/plain'] } });
    dropzone.element.dispatchEvent(event);
    await nextTick();

    expect(dropzone.attributes('data-dragging')).toBeUndefined();
  });

  it('shows the rejection messages and emits reject', async () => {
    const { wrapper, files, rejected } = mountUpload(ui, { multiple: true, accept: '.txt', maxSize: 100 });

    await chooseFiles(wrapper, [createFile('ok.txt'), createFile('bad.png', 10, 'image/png'), createFile('big.txt', 500)]);

    expect(files.value.map(file => file.name)).toEqual(['ok.txt']);
    expect(wrapper.get('[data-slot="file-upload-errors"]').attributes('role')).toBe('alert');
    expect(wrapper.findAll('[data-slot="file-upload-errors"] li').map(item => item.text())).toEqual([
      'bad.png is not an accepted file type.',
      'big.txt is larger than 100 B.',
    ]);
    expect(wrapper.get('[data-slot="file-upload-dropzone"]').attributes('data-invalid')).toBe('true');
    expect(rejected).toHaveLength(1);
    expect(rejected[0]).toHaveLength(2);
  });

  it('points the dropzone aria-describedby at the error list while errors show', async () => {
    const { wrapper } = mountUpload(ui, { accept: '.pdf' });
    const dropzone = wrapper.get('[data-slot="file-upload-dropzone"]');

    expect(dropzone.attributes('aria-describedby')).toBeUndefined();

    await chooseFiles(wrapper, [createFile('a.txt')]);
    const errorsId = wrapper.get('[data-slot="file-upload-errors"]').attributes('id');

    expect(errorsId).toBeTruthy();
    expect(dropzone.attributes('aria-describedby')).toBe(errorsId);

    await chooseFiles(wrapper, [createFile('b.pdf')]);

    expect(dropzone.attributes('aria-describedby')).toBeUndefined();
  });

  it('does not describe the dropzone with an error list that is not rendered', async () => {
    const { wrapper } = mountUpload(ui, { accept: '.pdf' }, false);

    await chooseFiles(wrapper, [createFile('a.txt')]);

    expect(wrapper.get('[data-slot="file-upload-dropzone"]').attributes('aria-describedby')).toBeUndefined();
  });

  it('blocks the browser default for files dragged over a disabled dropzone', async () => {
    const { wrapper } = mountUpload(ui, { disabled: true });
    const dropzone = wrapper.get('[data-slot="file-upload-dropzone"]');
    const dragover = dropEvent('dragover');
    const drop = dropEvent('drop', [createFile('a.txt')]);

    dropzone.element.dispatchEvent(dragover);
    dropzone.element.dispatchEvent(drop);
    await flushPromises();

    expect(dragover.defaultPrevented).toBe(true);
    expect(drop.defaultPrevented).toBe(true);
    expect(wrapper.findAll('[data-slot="file-upload-item"]')).toHaveLength(0);
  });

  it('clears the errors after a valid selection', async () => {
    const { wrapper } = mountUpload(ui, { multiple: true, accept: '.txt' });

    await chooseFiles(wrapper, [createFile('bad.png')]);
    expect(wrapper.find('[data-slot="file-upload-errors"]').exists()).toBe(true);

    await chooseFiles(wrapper, [createFile('ok.txt')]);
    expect(wrapper.find('[data-slot="file-upload-errors"]').exists()).toBe(false);
  });

  it('enforces maxFiles across selections', async () => {
    const { wrapper, files } = mountUpload(ui, { multiple: true, maxFiles: 2 });

    await chooseFiles(wrapper, [createFile('a.txt')]);
    await chooseFiles(wrapper, [createFile('b.txt'), createFile('c.txt')]);

    expect(files.value.map(file => file.name)).toEqual(['a.txt', 'b.txt']);
    expect(wrapper.get('[data-slot="file-upload-errors"]').text()).toContain('c.txt was not added. You can add up to 2 files.');
  });

  it('replaces the file without multiple', async () => {
    const { wrapper, files } = mountUpload(ui);

    await chooseFiles(wrapper, [createFile('a.txt')]);
    await chooseFiles(wrapper, [createFile('b.txt')]);

    expect(files.value.map(file => file.name)).toEqual(['b.txt']);
  });

  it('uses a custom message formatter', async () => {
    const { wrapper } = mountUpload(ui, { accept: '.txt', formatMessage: ({ file }: { file: File }) => `Nope: ${file.name}` });

    await chooseFiles(wrapper, [createFile('a.png')]);

    expect(wrapper.get('[data-slot="file-upload-errors"]').text()).toBe('Nope: a.png');
  });

  it('removes a file with its remove button and labels the button with the name', async () => {
    const { wrapper, files } = mountUpload(ui, { multiple: true });

    await chooseFiles(wrapper, [createFile('a.txt'), createFile('b.txt')]);
    const remove = wrapper.findAll('[data-slot="file-upload-item-remove"]')[0];

    expect(remove.attributes('aria-label')).toBe('Remove a.txt');
    await remove.trigger('click');

    expect(files.value.map(file => file.name)).toEqual(['b.txt']);
  });

  it('shows an image preview and revokes the object URL on removal', async () => {
    const { wrapper } = mountUpload(ui, { multiple: true });

    await chooseFiles(wrapper, [createFile('photo.png', 10, 'image/png'), createFile('notes.txt', 10, 'text/plain')]);

    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(wrapper.findAll('[data-slot="file-upload-item-preview"]')).toHaveLength(1);
    expect(wrapper.findAll('[data-slot="file-upload-item-icon"]')).toHaveLength(1);

    await wrapper.findAll('[data-slot="file-upload-item-remove"]')[0].trigger('click');

    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:preview');
  });

  it('revokes the object URL when the upload unmounts', async () => {
    const { wrapper } = mountUpload(ui);

    await chooseFiles(wrapper, [createFile('photo.png', 10, 'image/png')]);
    wrapper.unmount();

    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:preview');
  });

  it('shows a progress bar only for items with progress', async () => {
    const { wrapper } = mountUpload(ui, { multiple: true });

    await chooseFiles(wrapper, [createFile('a.png', 10, 'image/png'), createFile('b.png', 10, 'image/png')]);
    const bars = wrapper.findAll('[data-slot="file-upload-item-progress"]');

    expect(bars).toHaveLength(1);
    expect(bars[0].attributes('aria-valuenow')).toBe('40');
    expect(bars[0].attributes('aria-label')).toBe('Uploading a.png');
  });

  it('disables the dropzone, the trigger, and the input', async () => {
    const { wrapper, files } = mountUpload(ui, { disabled: true });
    const dropzone = wrapper.get('[data-slot="file-upload-dropzone"]');

    expect(wrapper.get('input[type="file"]').attributes('disabled')).toBeDefined();
    expect(wrapper.get('[data-slot="file-upload-trigger"]').attributes('disabled')).toBeDefined();
    expect(dropzone.attributes('aria-disabled')).toBe('true');
    expect(dropzone.attributes('tabindex')).toBe('-1');

    dropzone.element.dispatchEvent(dropEvent('drop', [createFile('a.txt')]));
    await flushPromises();

    expect(files.value).toEqual([]);
  });

  it('renders the list only when there are files', async () => {
    const { wrapper } = mountUpload(ui);

    expect(wrapper.find('[data-slot="file-upload-list"]').exists()).toBe(false);

    await chooseFiles(wrapper, [createFile('a.txt')]);

    expect(wrapper.get('[data-slot="file-upload-list"]').element.tagName).toBe('UL');
  });
});
