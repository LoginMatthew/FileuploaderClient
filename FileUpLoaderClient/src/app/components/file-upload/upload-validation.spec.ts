import { defaultUploadSizeLimits } from '../../interfaces/upload-size-limits';
import { validateUpload } from './upload-validation';

describe('validateUpload', () => {
  const perFileLimit = defaultUploadSizeLimits.maxFileSizeMiB * 1024 * 1024;
  const fileOfSize = (size: number) => ({ size });

  it('accepts a file at the per-file limit', () => {
    expect(validateUpload([fileOfSize(perFileLimit)])).toBeUndefined();
  });

  it('rejects empty files and files above the per-file limit', () => {
    expect(validateUpload([fileOfSize(0)])).toBe('emptyFiles');
    expect(validateUpload([fileOfSize(perFileLimit + 1)])).toBe('errorConfiguredFileSize');
  });

  it('enforces the total size and file count', () => {
    const fourLargeFiles = Array.from({ length: 4 }, () => fileOfSize(perFileLimit));
    expect(validateUpload(fourLargeFiles)).toBeUndefined();
    expect(validateUpload([...fourLargeFiles, fileOfSize(1)])).toBe('errorConfiguredBatchSize');
    expect(validateUpload(Array.from({ length: 11 }, () => fileOfSize(1)))).toBe('errorFileCount');
  });
});
