import { mountReadingControls } from './reading-controls.mjs';

// Standalone reading pages use normal links. Embedded cards keep the parent's controls.
if (typeof window !== 'undefined' && window.top === window && document.body) {
  mountReadingControls(document.body);
}
