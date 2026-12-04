// Regras do cadastro (nome e celular) usadas pela tela e pelo aviso de cadastro incompleto.
export interface ProfileDraft {
  name: string;
  phone: string;
}

export interface ProfileErrors {
  name?: string;
  phone?: string;
}

const MIN_NAME_LENGTH = 3;
const MAX_NAME_LENGTH = 120;
const BRAZIL_COUNTRY_CODE = '55';
const DDD_PLUS_NUMBER_LENGTHS = [10, 11];
const BRAZIL_WITH_COUNTRY_MIN_LENGTH = 12;

// Só dígitos, sem o código do país (55) quando ele foi digitado: DDD + número.
export function phoneDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  const hasCountryCode = digits.length >= BRAZIL_WITH_COUNTRY_MIN_LENGTH && digits.startsWith(BRAZIL_COUNTRY_CODE);
  return hasCountryCode ? digits.slice(BRAZIL_COUNTRY_CODE.length) : digits;
}

export function validateProfile(draft: ProfileDraft): ProfileErrors {
  const errors: ProfileErrors = {};
  const name = draft.name.trim();
  if (name.length < MIN_NAME_LENGTH || name.length > MAX_NAME_LENGTH) {
    errors.name = `Informe o nome completo, com ${MIN_NAME_LENGTH} a ${MAX_NAME_LENGTH} caracteres.`;
  }
  if (!DDD_PLUS_NUMBER_LENGTHS.includes(phoneDigits(draft.phone).length)) {
    errors.phone = 'Informe o DDD e o número, por exemplo (21) 99999-9999.';
  }
  return errors;
}

export function isProfileComplete(draft: ProfileDraft): boolean {
  return Object.keys(validateProfile(draft)).length === 0;
}

export function formatPhone(raw: string): string {
  const digits = phoneDigits(raw);
  if (digits.length === 11) return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  if (digits.length === 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return raw;
}
