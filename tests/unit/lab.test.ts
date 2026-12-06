import { expect, test } from 'vitest';
import { labName } from '../../src/lib/lab';

test('a mock component file name becomes a kebab-case route name', () => {
  expect(labName('ChatSwitch.astro')).toBe('chat-switch');
  expect(labName('LitLines.astro')).toBe('lit-lines');
  expect(labName('PhoneFrame.astro')).toBe('phone-frame');
  expect(labName('LiveInbox.astro')).toBe('live-inbox');
});

test('a full glob path and a single-word name work too', () => {
  expect(labName('/src/components/mock/ScrollStory.astro')).toBe('scroll-story');
  expect(labName('GroupList.astro')).toBe('group-list');
  expect(labName('Tray.astro')).toBe('tray');
});
