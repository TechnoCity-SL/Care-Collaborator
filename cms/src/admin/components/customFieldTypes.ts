import type { ReactNode } from 'react';

export interface CustomFieldInputProps<TValue> {
  attribute: {
    type: string;
    customField: string;
    [key: string]: unknown;
  };
  disabled?: boolean;
  error?: string;
  hint?: ReactNode;
  label?: ReactNode;
  labelAction?: ReactNode;
  name: string;
  onChange: (path: string, value: TValue) => void;
  required?: boolean;
  value?: TValue;
}
