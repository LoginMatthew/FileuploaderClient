import { FileService, uploadLimits } from './file.service';

describe('FileService upload validation', () => {
  const fileOfSize = (size: number) => ({ size }) as File;

  it('accepts a file at the per-file limit', () => {
    expect(FileService.validateUpload([fileOfSize(uploadLimits.fileBytes)])).toBeUndefined();
  });

  it('rejects empty files and files above the per-file limit', () => {
    expect(FileService.validateUpload([fileOfSize(0)])).toBeDefined();
    expect(FileService.validateUpload([fileOfSize(uploadLimits.fileBytes + 1)])).toBeDefined();
  });

  it('enforces the total size and file count', () => {
    const fourLargeFiles = Array.from({ length: 4 }, () => fileOfSize(uploadLimits.fileBytes));
    expect(FileService.validateUpload(fourLargeFiles)).toBeUndefined();
    expect(FileService.validateUpload([...fourLargeFiles, fileOfSize(1)])).toBeDefined();
    expect(FileService.validateUpload(Array.from({ length: 11 }, () => fileOfSize(1)))).toBeDefined();
  });
});
