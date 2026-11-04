import type { Ref } from 'vue';
import { createContext } from 'reka-ui';

export type FileRejectionCode = 'file-invalid-type' | 'file-too-large' | 'too-many-files';

export interface FileRejection {
  /** The file that was not added. */
  file: File;
  /** Why the file was not added. */
  code: FileRejectionCode;
  /** A message that is ready to show to the user. */
  message: string;
}

export type FileRejectionFormatter = (rejection: Pick<FileRejection, 'file' | 'code'>, limits: FileUploadLimits) => string;

export interface FileUploadLimits {
  accept?: string;
  maxFiles?: number;
  maxSize?: number;
}

export interface FileUploadContext {
  /** The files that were added and passed validation. */
  files: Ref<File[]>;
  /** The files rejected by the last selection or drop. */
  errors: Ref<FileRejection[]>;
  /** Whether files are being dragged over the dropzone. */
  dragging: Ref<boolean>;
  disabled: Ref<boolean>;
  multiple: Ref<boolean>;
  /** The id of the rendered `FileUploadErrors` list, used by the dropzone's `aria-describedby`. */
  errorsId: string;
  /** How many `FileUploadErrors` lists are mounted. */
  errorsMounted: Ref<number>;
  /** Opens the file picker. */
  open: () => void;
  /** Validates the files and adds the ones that pass. */
  addFiles: (files: File[]) => void;
  remove: (file: File) => void;
  clear: () => void;
  clearErrors: () => void;
  setDragging: (value: boolean) => void;
}

export const [injectFileUploadContext, provideFileUploadContext] = createContext<FileUploadContext>('FileUpload');

const sizeUnits = ['B', 'KB', 'MB', 'GB', 'TB'];

/** Formats a size in bytes, for example `1.5 MB`. Uses units of 1024 bytes. */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B';
  }

  const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), sizeUnits.length - 1);
  const value = bytes / 1024 ** unitIndex;
  const rounded = unitIndex === 0 || value >= 10 ? Math.round(value) : Math.round(value * 10) / 10;

  return `${rounded} ${sizeUnits[unitIndex]}`;
}

/**
 * Checks a file against an `accept` string like the `accept` attribute of a file input: a comma
 * separated list of extensions (`.pdf`), MIME types (`application/pdf`), and wildcards (`image/*`).
 * An empty `accept` accepts every file.
 */
export function isFileAccepted(file: Pick<File, 'name' | 'type'>, accept: string | undefined): boolean {
  const tokens = (accept ?? '')
    .split(',')
    .map(token => token.trim().toLowerCase())
    .filter(Boolean);

  if (tokens.length === 0) {
    return true;
  }

  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();

  return tokens.some((token) => {
    if (token.startsWith('.')) {
      return name.endsWith(token);
    }

    if (token.endsWith('/*')) {
      return type.startsWith(token.slice(0, -1));
    }

    return type === token;
  });
}

export function getDefaultRejectionMessage(rejection: Pick<FileRejection, 'file' | 'code'>, limits: FileUploadLimits): string {
  const { file, code } = rejection;

  if (code === 'file-invalid-type') {
    return `${file.name} is not an accepted file type.`;
  }

  if (code === 'file-too-large') {
    return `${file.name} is larger than ${formatFileSize(limits.maxSize ?? 0)}.`;
  }

  return `${file.name} was not added. You can add up to ${limits.maxFiles ?? 1} ${limits.maxFiles === 1 ? 'file' : 'files'}.`;
}

function isSameFile(first: File, second: File): boolean {
  return first.name === second.name && first.size === second.size && first.lastModified === second.lastModified;
}

export interface ValidateFilesOptions extends FileUploadLimits {
  multiple: boolean;
  /** The files that were added before. */
  current: File[];
  formatMessage?: FileRejectionFormatter;
}

export interface ValidateFilesResult {
  /** The new list of files. */
  files: File[];
  rejections: FileRejection[];
  /** Whether `files` differs from `current`. */
  changed: boolean;
}

/**
 * Adds `incoming` to the current files. Without `multiple`, a valid file replaces the current one
 * and the rest of the incoming files are rejected. Files that were already added are skipped.
 */
export function validateFiles(incoming: File[], options: ValidateFilesOptions): ValidateFilesResult {
  const { multiple, current, accept, maxSize, maxFiles, formatMessage = getDefaultRejectionMessage } = options;
  const limit = multiple ? (maxFiles ?? Number.POSITIVE_INFINITY) : 1;
  const limits = { accept, maxSize, maxFiles: multiple ? maxFiles : 1 };
  const rejections: FileRejection[] = [];
  const accepted: File[] = multiple ? [...current] : [];
  let added = 0;

  const reject = (file: File, code: FileRejectionCode) => {
    rejections.push({ file, code, message: formatMessage({ file, code }, limits) });
  };

  for (const file of incoming) {
    if (!isFileAccepted(file, accept)) {
      reject(file, 'file-invalid-type');
      continue;
    }

    if (maxSize !== undefined && file.size > maxSize) {
      reject(file, 'file-too-large');
      continue;
    }

    if (multiple && accepted.some(existing => isSameFile(existing, file))) {
      continue;
    }

    if (accepted.length >= limit) {
      reject(file, 'too-many-files');
      continue;
    }

    accepted.push(file);
    added += 1;
  }

  return { files: accepted, rejections, changed: added > 0 };
}
