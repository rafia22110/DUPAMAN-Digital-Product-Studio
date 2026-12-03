import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countDopamintItems,
  dopamintItems,
  publicDopamintItems,
  referenceDopamintItems,
  matchesDopamintFilter,
} from '../../src/data/dopamint.ts';
import { projectFilters, projects, getProject } from '../../src/data/projects.ts';
import { downloads, getDownload } from '../../src/data/downloads.ts';

test('DOPAMINT public gallery contains original work only', () => {
  assert.equal(publicDopamintItems.length, 9);
  assert.equal(referenceDopamintItems.length, 24);
  assert.equal(dopamintItems.length, 33);
  assert.ok(publicDopamintItems.every((item) => item.kind === 'original' && item.published));
  assert.ok(referenceDopamintItems.every((item) => item.kind === 'reference' && !item.published));
});

test('DOPAMINT category counts are derived consistently', () => {
  assert.equal(countDopamintItems('all'), 9);
  assert.equal(countDopamintItems('originals'), 9);
  assert.equal(countDopamintItems('product'), 2);
  assert.equal(countDopamintItems('packaging'), 2);
  assert.equal(countDopamintItems('flavors'), 2);
  assert.equal(countDopamintItems('sets'), 3);
  assert.equal(countDopamintItems('packaging', referenceDopamintItems), 12);
  assert.equal(countDopamintItems('sets', referenceDopamintItems), 3);
  assert.equal(countDopamintItems('packaging', dopamintItems), 14);
});

test('DOPAMINT filter matching treats originals as a provenance view', () => {
  const original = publicDopamintItems[0];
  const reference = referenceDopamintItems[0];
  assert.ok(original && reference);
  assert.equal(matchesDopamintFilter(original, 'originals'), true);
  assert.equal(matchesDopamintFilter(reference, 'originals'), false);
  assert.equal(matchesDopamintFilter(reference, 'all'), true);
});

test('project filter counts match the project metadata', () => {
  assert.deepEqual(
    projectFilters.map(({ id, count }) => [id, count]),
    [
      ['ai', 2],
      ['immersive', 2],
      ['learning', 4],
      ['assistive', 2],
      ['trust', 1],
      ['civic', 1],
    ],
  );
  assert.equal(projects.length, 12);
});

test('known link mismatches stay corrected', () => {
  const oculo = getProject('oculoflow');
  const sukkah = getProject('sukkah-geometry');
  assert.equal(oculo?.sourceUrl, 'https://github.com/rafia22110/beuofdtast');
  assert.equal(oculo?.liveUrl, 'https://beuofdtast.vercel.app');
  assert.equal(sukkah?.caseStudyUrl, '/work/sukkah-geometry/');
  assert.match(sukkah?.note || '', /legacy punctuation-only name/i);
});

test('download resources have unique slugs and real content', () => {
  assert.equal(new Set(downloads.map((resource) => resource.slug)).size, downloads.length);
  for (const resource of downloads) {
    assert.ok(resource.content.length > 100);
    assert.equal(getDownload(resource.slug)?.filename, resource.filename);
  }
  assert.equal(getDownload('not-a-resource'), undefined);
});
