/**
 * The call-card overlay is mounted from the browser bundle, which tests do not
 * execute in a DOM. Keep a cheap guard on the React 19 boundary that broke it:
 * the bundle must ask the host module table for `react-dom/client`, where
 * `createRoot` lives, rather than the old package-root export.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { describe, it } from 'node:test';

describe('client bundle React 19 boundary', () => {
  it('imports createRoot from react-dom/client', async () => {
    const bundle = await readFile(new URL('../lib/client.js', import.meta.url), 'utf8');
    assert.match(bundle, /require\(["']react-dom\/client["']\)/);
    assert.match(bundle, /createRoot/);
    assert.doesNotMatch(bundle, /require\(["']react-dom["']\)/, 'the package root no longer exports createRoot in React 19');
  });
});
