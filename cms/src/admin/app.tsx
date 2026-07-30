import type { ComponentType } from 'react';
import type { StrapiApp } from '@strapi/strapi/admin';

// Strapi's CustomField.components.Input type only allows a prop-less ComponentType,
// even though the framework calls it with the field-specific props at runtime.
type InputModule = { default?: ComponentType };

export default {
  config: {
    locales: [],
  },
  bootstrap() {},
  register(app: StrapiApp) {
    app.customFields.register({
      name: 'category-picker',
      type: 'string',
      intlLabel: {
        id: 'care-collaborator.category-picker.label',
        defaultMessage: 'Category',
      },
      intlDescription: {
        id: 'care-collaborator.category-picker.description',
        defaultMessage: 'Type to search existing categories, or type a new name and press Enter to create one.',
      },
      components: {
        Input: async () => (await import('./components/CategoryPickerInput')) as unknown as InputModule,
      },
    });

    app.customFields.register({
      name: 'tag-picker',
      type: 'json',
      intlLabel: {
        id: 'care-collaborator.tag-picker.label',
        defaultMessage: 'Tags',
      },
      intlDescription: {
        id: 'care-collaborator.tag-picker.description',
        defaultMessage: 'Type to search existing tags, or type a new name and press Enter to create one.',
      },
      components: {
        Input: async () => (await import('./components/TagPickerInput')) as unknown as InputModule,
      },
    });
  },
};
