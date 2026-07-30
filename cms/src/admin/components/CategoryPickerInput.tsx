import * as React from 'react';
import { Combobox, ComboboxOption, Field } from '@strapi/design-system';
import { useTaxonomyOptions } from './useTaxonomyOptions';
import type { CustomFieldInputProps } from './customFieldTypes';

const ENDPOINT = '/api/article-taxonomy/categories';

const CategoryPickerInput = React.forwardRef<HTMLInputElement, CustomFieldInputProps<string | null>>(
  ({ disabled, error, hint, label, labelAction, name, onChange, required, value }, ref) => {
    const options = useTaxonomyOptions(ENDPOINT);

    const commit = (nextValue?: string) => {
      onChange(name, nextValue ?? null);
    };

    return (
      <Field.Root name={name} id={name} error={error} hint={hint} required={required}>
        {label && <Field.Label action={labelAction}>{label}</Field.Label>}
        <Combobox
          ref={ref}
          value={value ?? undefined}
          onChange={commit}
          onClear={() => commit(undefined)}
          onCreateOption={commit}
          disabled={disabled}
          creatable
          createMessage={(typed) => `Create "${typed}"`}
          placeholder="Type to search or create a category..."
        >
          {options.map((option) => (
            <ComboboxOption key={option} value={option}>
              {option}
            </ComboboxOption>
          ))}
        </Combobox>
        <Field.Hint />
        <Field.Error />
      </Field.Root>
    );
  }
);

export default CategoryPickerInput;
