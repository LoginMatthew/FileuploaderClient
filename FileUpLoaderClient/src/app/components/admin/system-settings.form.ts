import { FormBuilder, Validators } from '@angular/forms';
import { defaultUploadSizeLimits } from '../../interfaces/upload-size-limits';

export function createSystemSettingsForm(formBuilder: FormBuilder) {
  const uploadCountValidators = integerValidators(0, 100000);
  const { maxFileSizeMiB, maxBatchSizeMiB } = defaultUploadSizeLimits;

  return formBuilder.nonNullable.group({
    announcement: ['', Validators.maxLength(500)],
    blockedExtensions: ['', Validators.maxLength(500)],
    hourlyUploadLimit: [0, uploadCountValidators],
    dailyUploadLimit: [0, uploadCountValidators],
    maxFileSizeMiB: [maxFileSizeMiB, integerValidators(1, maxFileSizeMiB)],
    maxBatchSizeMiB: [maxBatchSizeMiB, integerValidators(1, maxBatchSizeMiB)]
  }, {
    validators: control => {
      const fileLimit = control.get('maxFileSizeMiB')?.value;
      const batchLimit = control.get('maxBatchSizeMiB')?.value;

      return fileLimit > batchLimit ? { uploadLimitOrder: true } : null;
    }
  });
}

function integerValidators(min: number, max: number) {
  return [Validators.required, Validators.min(min), Validators.max(max), Validators.pattern(/^\d+$/)];
}
