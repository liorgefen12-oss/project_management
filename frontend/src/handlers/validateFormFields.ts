import { ValidationError } from "../API/ErrorClasses";

export const MAX_INTEGER = 2_147_483_647;

export function textError(value: string, label: string, maxLength: number) {
  const length = value.trim().length;
  if (length === 0) {
    return new ValidationError(`${label} is required.`);
  } else if (length > maxLength) {
    return new ValidationError(
      `${label} must be ${maxLength} characters or fewer.`,
    );
  }
  return null;
}

export function integerError(value: number | null, label: string, min: number) {
  if (value === null) {
    return new ValidationError(`${label} is required.`);
  } else if (!Number.isInteger(value) || value < min || value > MAX_INTEGER) {
    return new ValidationError(
      `${label} must be a whole number between ${min} and ${MAX_INTEGER}.`,
    );
  }
  return null;
}

export function optionalIntegerError(value: string, label: string) {
  return value === "" ? null : integerError(Number(value), label, 0);
}

export function validOutlookEmail(email: string) {
  return /^(?:[A-Za-z0-9_'+-]+\.)*[A-Za-z0-9_'+-]*[A-Za-z0-9_+-]@outlook\.com$/i.test(
    email,
  );
}

export function constraintError(form: HTMLFormElement) {
  const field = form.querySelector<HTMLInputElement | HTMLTextAreaElement>(
    "input:invalid, textarea:invalid",
  );
  return field ? new ValidationError(field.validationMessage) : null;
}
