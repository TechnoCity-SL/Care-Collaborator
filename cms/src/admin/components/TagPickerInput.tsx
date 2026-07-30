import * as React from 'react';
import { Combobox, ComboboxOption, Field, Flex, Tag } from '@strapi/design-system';
import { Cross } from '@strapi/icons';
import { useTaxonomyOptions } from './useTaxonomyOptions';
import type { CustomFieldInputProps } from './customFieldTypes';

const ENDPOINT = '/api/article-taxonomy/tags';

const TagPickerInput = React.forwardRef<HTMLInputElement, CustomFieldInputProps<string[] | null>>(
  ({ disabled, error, hint, label, labelAction, name, onChange, required, value }, ref) => {
    const suggestions = useTaxonomyOptions(ENDPOINT);
    const tags = value ?? [];
    // Forces the "add a tag" combobox to remount (clearing its typed text) after each addition.
    const [comboboxKey, setComboboxKey] = React.useState(0);

    const commit = (nextTags: string[]) => {
      onChange(name, nextTags);
    };

    const addTag = (typed?: string) => {
      if (!typed) return;
      // Supports pasting/typing a comma-separated list ("Aged Care, eSignature") as multiple tags at once.
      const newTags = typed
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean);
      if (newTags.length === 0) return;

      const merged = [...tags];
      for (const tag of newTags) {
        const alreadyAdded = merged.some((existing) => existing.toLowerCase() === tag.toLowerCase());
        if (!alreadyAdded) {
          merged.push(tag);
        }
      }
      if (merged.length !== tags.length) {
        commit(merged);
      }
      setComboboxKey((key) => key + 1);
    };

    const removeTag = (tag: string) => {
      commit(tags.filter((existing) => existing !== tag));
    };

    const availableSuggestions = suggestions.filter(
      (suggestion) => !tags.some((tag) => tag.toLowerCase() === suggestion.toLowerCase())
    );

    return (
      <Field.Root name={name} id={name} error={error} hint={hint} required={required}>
        {label && <Field.Label action={labelAction}>{label}</Field.Label>}
        {tags.length > 0 && (
          <Flex wrap="wrap" gap={2}>
            {tags.map((tag) => (
              <Tag key={tag} icon={<Cross />} onClick={() => removeTag(tag)} disabled={disabled}>
                {tag}
              </Tag>
            ))}
          </Flex>
        )}
        <Combobox
          key={comboboxKey}
          ref={ref}
          onChange={addTag}
          onCreateOption={addTag}
          disabled={disabled}
          creatable
          createMessage={(typed) => `Create "${typed}"`}
          placeholder="Type to search or create a tag..."
        >
          {availableSuggestions.map((option) => (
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

export default TagPickerInput;
