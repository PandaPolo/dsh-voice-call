/**
 * The plugin's declared harness compatibility, checked by the host's own gate.
 *
 * `evaluatePluginCompatibility` (in `@deepseek-ai/dsh-app-boot`) gates a
 * profile bundle at startup. If the manifest's declared range does not admit
 * the running version, the bundle is **skipped** — not warned about, not
 * degraded. That is what happened when the baseline moved: 0.3.7 declared
 * `"@deepseek-ai/dsh-tools": "^0.1.7-rc.2"`, and a 0.2.0-rc.1 profile printed
 *
 *   dsh: skipping profile bundle "dsh-voice-call": Error: Plugin
 *   dsh-voice-call@0.3.7 is incompatible with dsh 0.2.0-rc.1: peerDependencies
 *   {…} … grant the exact-version exemption with `dsh plugin allow-version`
 *
 * and the plugin was simply not there — every one of its tools, routes and
 * client nodes gone, while all 284 tests stayed green. No test had ever read
 * the manifest against the gate, so nothing knew that "compatible with
 * 0.1.7-rc.2" had been written into the package as "refused by 0.2.0-rc.1".
 *
 * So this file runs the real predicate over the real manifest for every
 * baseline the README claims, and proves the predicate actually bites.
 *
 * 0.2.1-rc.2 introduced `engines.dsh`: when it is present, the host reads that
 * range alone and ignores every DSH peer. Voice-call deliberately adopted it
 * in 0.3.15, and 0.3.17 moves the same window to DSH 0.4.0-rc.1. The range is
 * the single compatibility gate: it admits the tested baseline (and later 0.4
 * releases) while refusing every retired release and the untested next minor.
 * The DSH peers stay pinned to the same range so the package metadata and
 * dependency resolution agree with the gate.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { evaluatePluginCompatibility } from '@deepseek-ai/dsh-app-boot';

/**
 * Harness releases this plugin is built and tested against. The 0.3.17 line
 * deliberately drops every older DSH release; the range in package.json still
 * leaves room for later 0.4.x upgrades without another manifest change.
 */
const SUPPORTED = ['0.4.0-rc.1'];
const DECLARED_RANGE = '^0.4.0-rc.1';

/** Releases the 0.3.17 line explicitly drops, including the previously claimed 0.3 line. */
const RETIRED = [
  '0.1.7-rc.2', '0.2.0-rc.1', '0.2.0-rc.2', '0.2.1-rc.2', '0.2.1-rc.3', '0.2.2-rc.1',
  '0.2.2-rc.2', '0.2.3-alpha.1', '0.3.0-rc.1', '0.3.0-rc.2', '0.3.0', '0.3.1',
  '0.3.16', '0.3.99', '0.4.0-alpha.1', '0.4.0-alpha.2', '0.4.0-alpha.3', '0.4.0-rc.0',
];

type Manifest = {
  name: string;
  version: string;
  peerDependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  engines?: Record<string, string>;
  dsh?: { client?: { inject?: string[] } };
};

const manifest = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
) as Manifest;

/** The peers the gate looks at: `@deepseek-ai/dsh` and `@deepseek-ai/dsh-*`. */
const gated = (deps: Record<string, string>) =>
  Object.fromEntries(
    Object.entries(deps).filter(
      ([name]) => name === '@deepseek-ai/dsh' || name.startsWith('@deepseek-ai/dsh-'),
    ),
  );

/** Unsatified peers for a running version, in the host's own words (`undefined` = loads). */
const refused = (source: Manifest, runtimeVersion: string) =>
  evaluatePluginCompatibility(
    { ...source, peerDependencies: { ...source.peerDependencies } },
    {},
    runtimeVersion,
  );

/** The same decision with `engines.dsh` removed, to check the peer metadata itself. */
const refusedByPeers = (source: Manifest, runtimeVersion: string) => {
  const { engines: _engines, ...peerOnly } = source;
  return evaluatePluginCompatibility(
    { ...peerOnly, peerDependencies: { ...source.peerDependencies } },
    {},
    runtimeVersion,
  );
};

/** Every `@deepseek-ai/dsh*` package name that appears in a source import. */
function usedBySource(): string[] {
  const found = new Set<string>();
  const walk = (dir: URL) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, dir);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (!/\.(ts|tsx)$/.test(entry.name)) continue;
      const source = readFileSync(full, 'utf8');
      for (const match of source.matchAll(/['"](@deepseek-ai\/dsh[a-z0-9-]*(?:\/[^'"]*)?)['"]/g)) {
        // The specifier may carry a subpath (`dsh-client-ui-chat/client`); the
        // package name is what the gate looks at.
        found.add(`@deepseek-ai/${(match[1] ?? '').slice('@deepseek-ai/'.length).split('/')[0] ?? ''}`);
      }
    }
  };
  walk(new URL('../src/', import.meta.url));
  return [...found].filter((name) => name.length > '@deepseek-ai/'.length).sort();
}

describe('harness compatibility declaration', () => {
  it('loads on every baseline we claim to support', () => {
    for (const runtimeVersion of SUPPORTED) {
      const issue = refused(manifest, runtimeVersion);
      assert.equal(
        issue === undefined ? '' : JSON.stringify(issue.requirements),
        '',
        `dsh ${runtimeVersion} would skip the bundle`,
      );
    }
  });

  it('declares engines.dsh as the single compatibility window', () => {
    assert.equal(manifest.engines?.dsh, DECLARED_RANGE);
    // The caret is intentional: it admits 0.4.0-rc.1 through 0.4.x, never 0.5.0.
    for (const runtimeVersion of ['0.4.0-rc.1', '0.4.0-rc.2', '0.4.0', '0.4.1', '0.4.99']) {
      assert.equal(refused(manifest, runtimeVersion), undefined, `dsh ${runtimeVersion} should load`);
    }
    for (const runtimeVersion of [...RETIRED, '0.5.0-rc.1', '0.5.0', '1.0.0']) {
      const issue = refused(manifest, runtimeVersion);
      assert.ok(issue !== undefined, `dsh ${runtimeVersion} must not be admitted by ${DECLARED_RANGE}`);
      assert.deepEqual(Object.keys(issue?.requirements ?? {}), ['engines.dsh']);
      assert.equal(issue?.exempted, false);
    }
  });

  it('keeps every DSH peer on the same supported line', () => {
    const peers = Object.entries(gated(manifest.peerDependencies));
    assert.ok(peers.length > 8, 'the peer list is unexpectedly short');
    for (const [name, range] of peers) {
      assert.equal(range, DECLARED_RANGE, `${name} declares ${range}, not ${DECLARED_RANGE}`);
      assert.equal(refusedByPeers(manifest, '0.4.0-rc.1'), undefined, `${name} should admit the tested baseline`);
    }
    for (const runtimeVersion of [...RETIRED, '0.5.0']) {
      assert.ok(refusedByPeers(manifest, runtimeVersion) !== undefined, `peers should not admit ${runtimeVersion}`);
    }
  });

  it('the gate really refuses a range that stops at the old baseline', () => {
    // This is 0.3.7 verbatim: one caret, and the new host drops the plugin.
    const single = {
      name: 'dsh-voice-call',
      version: '0.3.7',
      peerDependencies: { '@deepseek-ai/dsh-tools': '^0.1.7-rc.2' },
    } as unknown as Manifest;
    const issue = refused(single, '0.2.0-rc.1');
    assert.ok(issue !== undefined, 'a guard that cannot fail is not a guard');
    assert.deepEqual(Object.keys(issue?.requirements ?? {}), ['@deepseek-ai/dsh-tools']);
    assert.equal(issue?.exempted, false);
    // …and the same manifest is fine where it was written to be.
    assert.equal(refused(single, '0.1.7-rc.2'), undefined);
  });

  it('uses engines.dsh as the gate without letting a stale peer narrow it', () => {
    // One peer frozen at the retired train: the engine range still decides for
    // the host, so the bundle loads where it actually runs.
    const stalePeer = {
      ...manifest,
      peerDependencies: { ...manifest.peerDependencies, '@deepseek-ai/dsh-tools': '^0.3.0-rc.2' },
    };
    assert.equal(refused(stalePeer, '0.4.0-rc.1'), undefined);
    // Remove the engine range and those same peers are what refuses the bundle.
    assert.deepEqual(
      Object.keys(refusedByPeers(stalePeer, '0.4.0-rc.1')?.requirements ?? {}),
      ['@deepseek-ai/dsh-tools'],
    );
  });

  it('keeps every gated devDependency at the tested baseline', () => {
    const pins = Object.entries(gated(manifest.devDependencies));
    assert.ok(pins.length > 0, 'the suite is meaningless if nothing is pinned');
    for (const [name, pin] of pins) {
      assert.ok(SUPPORTED.includes(pin), `${name} is pinned to ${pin}, which is not a claimed baseline`);
    }
  });

  it('declares a peer for every harness package the plugin itself uses', () => {
    // A seam the code touches but the manifest does not name is invisible to the
    // gate: the host would happily load the plugin against a release where that
    // package moved, and fail at activation instead of refusing to start.
    const peers = Object.keys(gated(manifest.peerDependencies));
    for (const name of usedBySource()) {
      assert.ok(peers.includes(name), `${name} is imported by src/ but not declared as a peer`);
    }
    for (const name of manifest.dsh?.client?.inject ?? []) {
      assert.ok(peers.includes(name), `${name} is a client inject target but not declared as a peer`);
    }
    assert.ok(usedBySource().length > 8, 'the scan found nothing to check');
  });
});
