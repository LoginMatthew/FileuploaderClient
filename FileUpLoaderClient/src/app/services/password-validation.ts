import { ValidatorFn, Validators } from '@angular/forms';

export const passwordValidators = [Validators.required, Validators.minLength(8), Validators.maxLength(128)];


export const passwordsMatch: ValidatorFn = group =>
  group.get('password')?.value === group.get('confirmPassword')?.value ? null : { passwordNotMatch: true };
