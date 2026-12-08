declare module 'amphtml-validator' {
  export interface ValidationError {
    severity: 'ERROR' | 'WARNING' | 'UNKNOWN_SEVERITY';
    line: number;
    col: number;
    message: string;
    specUrl?: string;
    code: string;
    params: string[];
  }

  export interface ValidationResult {
    status: 'PASS' | 'FAIL';
    errors: ValidationError[];
  }

  export interface Validator {
    validateString(html: string): ValidationResult;
  }

  export function getInstance(validatorUrl?: string): Promise<Validator>;
}
