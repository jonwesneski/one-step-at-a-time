import type { Preview } from '@storybook/web-components-vite';
import { setCustomElementsManifest } from '@storybook/web-components-vite';

import customElements from '../custom-elements.json';

import '../src/index';

setCustomElementsManifest(customElements);

const preview: Preview = {
  parameters: {
    docs: {
      // Controls list only what each story's own args and argTypes configure.
      extractArgTypes: () => ({}),
      source: { state: 'closed' },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    options: {
      storySort: {
        order: [
          'Introduction',
          'Guides',
          ['Getting Started', 'Framework Integration', 'Concepts'],
          'Note',
          'Chord',
          'Rest',
          'Clef',
          'Staff',
          'Measure',
          'Composition',
          'Universal Notations',
          [
            'Ties',
            'Slurs',
            'Glissandos',
            'Dynamics & Hairpins',
            'Tuplets',
            'Arpeggio',
            'Grace Notes',
            'Trills',
            'Tremolos',
            'Octave Signs',
            'Clef Changes',
            'Key Changes',
            'Quarter-Tones',
            'Technique Text',
            'Repeats',
            'Beams',
            'Voices',
            'Unisons',
          ],
          'Instruments',
          [
            'Voice',
            'Guitar',
            'Strings',
            'Winds & Brass',
            'Keyboard',
            'Percussion',
          ],
        ],
      },
    },
  },
  tags: ['autodocs'],
};

export default preview;
