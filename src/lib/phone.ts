export const NIGERIA_DIAL_CODE = '+234'
export const NIGERIA_NATIONAL_DIGITS = 10

/**
 * Extracts the Nigerian national number (10 digits, no leading 0) from any
 * stored or pasted phone value, removing duplicated +234 / 234 / 0 prefixes.
 */
export function nationalDigits(value: string) {
  let digits = value.replace(/\D/g, '')

  if (digits.startsWith('00234')) digits = digits.slice(5)
  if (digits.startsWith('234') && digits.length > NIGERIA_NATIONAL_DIGITS) {
    digits = digits.slice(3)
  }
  if (digits.startsWith('0') && digits.length > NIGERIA_NATIONAL_DIGITS) {
    digits = digits.slice(1)
  }

  return digits.slice(0, NIGERIA_NATIONAL_DIGITS)
}

export function formatNationalNumber(digits: string) {
  return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 10)]
    .filter(Boolean)
    .join(' ')
}

/** Builds the stored phone value, e.g. `+234 803 412 8890`. */
export function toPhoneValue(value: string) {
  const digits = nationalDigits(value)
  return digits ? `${NIGERIA_DIAL_CODE} ${formatNationalNumber(digits)}` : ''
}

export function isValidNigerianPhone(value: string) {
  return /^[789]\d{9}$/.test(nationalDigits(value))
}
