export interface UploadSizeLimits {
  maxFileSizeMiB: number;
  maxBatchSizeMiB: number;
}

export const defaultUploadSizeLimits: Readonly<UploadSizeLimits> = {
  maxFileSizeMiB: 25,
  maxBatchSizeMiB: 100
};
