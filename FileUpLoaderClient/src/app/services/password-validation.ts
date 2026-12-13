import { ValidatorFn, Validators } from '@angular/forms';

export const passwordValidators = [Validators.required, Validators.minLength(8), Validators.maxLength(128)];

export const passwordErrors = [
  { type: 'required', message: 'Password is required.' },
  { type: 'minlength', message: 'Use at least 8 characters.' },
  { type: 'maxlength', message: 'Use at most 128 characters.' }
];

export const passwordsMatch: ValidatorFn = group =>
  group.get('password')?.value === group.get('confirmPassword')?.value ? null : { passwordNotMatch: true };
