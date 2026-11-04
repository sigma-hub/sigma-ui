import { describe, expect, it } from 'vitest';
import {
  formatFileSize,
  getDefaultRejectionMessage,
  isFileAccepted,
  validateFiles,
} from '@ui/registry/shared/ui/file-upload/file-upload-state';

function createFile(name: string, size = 10, type = '', lastModified = 1) {
  const file = new File([new Uint8Array(size)], name, { type, lastModified });

  return file;
}

describe('formatFileSize', () => {
  it('formats bytes, kilobytes, megabytes, and gigabytes', () => {
    expect(formatFileSize(0)).toBe('0 B');
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(formatFileSize(2 * 1024 * 1024)).toBe('2 MB');
    expect(formatFileSize(15 * 1024 * 1024)).toBe('15 MB');
    expect(formatFileSize(3 * 1024 ** 3)).toBe('3 GB');
  });

  it('handles values that are not sizes', () => {
    expect(formatFileSize(-1)).toBe('0 B');
    expect(formatFileSize(Number.NaN)).toBe('0 B');
  });
});

describe('isFileAccepted', () => {
  it('accepts everything without an accept list', () => {
    expect(isFileAccepted(createFile('a.exe'), undefined)).toBe(true);
    expect(isFileAccepted(createFile('a.exe'), '')).toBe(true);
  });

  it('matches extensions case-insensitively', () => {
    expect(isFileAccepted(createFile('Report.PDF'), '.pdf')).toBe(true);
    expect(isFileAccepted(createFile('report.docx'), '.pdf')).toBe(false);
  });

  it('matches MIME types and wildcards', () => {
    expect(isFileAccepted(createFile('a', 1, 'image/png'), 'image/*')).toBe(true);
    expect(isFileAccepted(createFile('a', 1, 'application/pdf'), 'image/*')).toBe(false);
    expect(isFileAccepted(createFile('a', 1, 'application/pdf'), 'application/pdf')).toBe(true);
  });

  it('accepts a file that matches any entry of a list', () => {
    expect(isFileAccepted(createFile('a.png', 1, 'image/png'), 'application/pdf, .png')).toBe(true);
  });
});

describe('validateFiles', () => {
  it('adds valid files to the current ones with multiple', () => {
    const current = [createFile('a.txt', 1, '', 1)];
    const result = validateFiles([createFile('b.txt')], { multiple: true, current });

    expect(result.files.map(file => file.name)).toEqual(['a.txt', 'b.txt']);
    expect(result.changed).toBe(true);
    expect(result.rejections).toEqual([]);
  });

  it('replaces the current file without multiple', () => {
    const result = validateFiles([createFile('b.txt')], { multiple: false, current: [createFile('a.txt')] });

    expect(result.files.map(file => file.name)).toEqual(['b.txt']);
  });

  it('keeps the first file without multiple and rejects the rest', () => {
    const result = validateFiles([createFile('a.txt'), createFile('b.txt')], { multiple: false, current: [] });

    expect(result.files.map(file => file.name)).toEqual(['a.txt']);
    expect(result.rejections.map(item => [item.file.name, item.code])).toEqual([['b.txt', 'too-many-files']]);
  });

  it('keeps the current file when nothing valid is dropped', () => {
    const current = [createFile('a.txt')];
    const result = validateFiles([createFile('b.exe')], { multiple: false, current, accept: '.txt' });

    expect(result.files).toEqual([]);
    expect(result.changed).toBe(false);
    expect(result.rejections[0].code).toBe('file-invalid-type');
  });

  it('rejects files of the wrong type', () => {
    const result = validateFiles([createFile('a.exe'), createFile('b.png', 1, 'image/png')], { multiple: true, current: [], accept: 'image/*' });

    expect(result.files.map(file => file.name)).toEqual(['b.png']);
    expect(result.rejections).toHaveLength(1);
    expect(result.rejections[0]).toMatchObject({ code: 'file-invalid-type', message: 'a.exe is not an accepted file type.' });
  });

  it('rejects files over maxSize and allows files at the limit', () => {
    const result = validateFiles([createFile('big.bin', 2049), createFile('ok.bin', 2048)], { multiple: true, current: [], maxSize: 2048 });

    expect(result.files.map(file => file.name)).toEqual(['ok.bin']);
    expect(result.rejections[0]).toMatchObject({ code: 'file-too-large', message: 'big.bin is larger than 2 KB.' });
  });

  it('rejects files beyond maxFiles, counting the current files', () => {
    const current = [createFile('a.txt', 1, '', 1)];
    const result = validateFiles([createFile('b.txt'), createFile('c.txt')], { multiple: true, current, maxFiles: 2 });

    expect(result.files.map(file => file.name)).toEqual(['a.txt', 'b.txt']);
    expect(result.rejections[0]).toMatchObject({ code: 'too-many-files', message: 'c.txt was not added. You can add up to 2 files.' });
  });

  it('skips a file that was already added', () => {
    const current = [createFile('a.txt', 10, '', 5)];
    const result = validateFiles([createFile('a.txt', 10, '', 5)], { multiple: true, current });

    expect(result.files).toHaveLength(1);
    expect(result.changed).toBe(false);
    expect(result.rejections).toEqual([]);
  });

  it('uses a custom message formatter', () => {
    const result = validateFiles([createFile('a.exe')], {
      multiple: true,
      current: [],
      accept: '.txt',
      formatMessage: ({ file, code }) => `${code}:${file.name}`,
    });

    expect(result.rejections[0].message).toBe('file-invalid-type:a.exe');
  });

  it('words the default too-many-files message for one file', () => {
    expect(getDefaultRejectionMessage({ file: createFile('a.txt'), code: 'too-many-files' }, { maxFiles: 1 })).toBe('a.txt was not added. You can add up to 1 file.');
  });
});
