import { defaultUploadSizeLimits } from '../../interfaces/upload-size-limits';

export const maxUploadFileCount = 10;
const bytesPerMiB = 1024 * 1024;

export function validateUpload(files: readonly Pick<File, 'size'>[], limits = defaultUploadSizeLimits): string | undefined {
  if (files.length === 0)
    return 'chooseFiles';

  if (files.some(file => file.size === 0))
    return 'emptyFiles';

  if (files.length > maxUploadFileCount)
    return 'errorFileCount';

  const maxFileSize = limits.maxFileSizeMiB * bytesPerMiB;
  const maxBatchSize = limits.maxBatchSizeMiB * bytesPerMiB;

  if (files.some(file => file.size > maxFileSize))
    return 'errorConfiguredFileSize';

  if (files.reduce((sum, file) => sum + file.size, 0) > maxBatchSize)
    return 'errorConfiguredBatchSize';

  return undefined;
}
