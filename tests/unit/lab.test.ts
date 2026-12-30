import { expect, test } from 'vitest';
import { labName } from '../../src/lib/lab';

test('a mock component file name becomes a kebab-case route name', () => {
  expect(labName('RecordFlow.astro')).toBe('record-flow');
  expect(labName('GroupList.astro')).toBe('group-list');
});

test('a full glob path and a single-word name work too', () => {
  expect(labName('/src/components/mock/ScrollStory.astro')).toBe('scroll-story');
  expect(labName('Tray.astro')).toBe('tray');
});
