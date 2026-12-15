import type { Preview } from '@storybook/web-components-vite';
import { addons } from 'storybook/preview-api';
import { light, dark } from './forge-theme';

import './preview-global.scss';

const toggleDarkTheme = (value: boolean): boolean => document.body.classList.toggle('forge-storybook-dark', value);
const channel = addons.getChannel();
channel.on('DARK_MODE', isDark => toggleDarkTheme(isDark));
channel.off('DARK_MODE', isDark => toggleDarkTheme(isDark));

const preview: Preview = {
  parameters: {
    docs: {
      source: {
        format: 'html',
        dark: true,
        transform: (source: string) => source.replace(/=""/g, '') // Remove empty attributes
      },
      toc: {
        contentsSelector: '.sbdocs-content',
        headingSelector: 'h2,h3,h4'
      }
    },
    darkMode: { light, dark },
    options: {
      storySort: {
        order: [
          'Components',
          'Rich Text Editor',
          ['Editor', 'Features', 'Renderer', 'Recipes'],
          'Data Table RFC',
          [
            'Compositions',
            [
              'Basic Table',
              'Sorting And Filtering',
              'Search And Toolbar',
              'Pagination',
              'Selectable Rows',
              'Custom Cells',
              'Column Visibility And Pinning',
              'Server Side Data',
              'Large Datasets',
              'Appearance',
              'Empty And Loading States'
            ]
          ]
        ],
        method: 'alphabetical'
      }
    }
  }
};

export default preview;
