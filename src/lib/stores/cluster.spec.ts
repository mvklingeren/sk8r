import { afterEach, describe, expect, it, vi } from 'vitest';
import { clusterStore, splitForStorage, mergeFromStorage, type CustomCluster } from './cluster';

describe('clusterStore.addCluster', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('works without crypto.randomUUID, as on a plain-HTTP deployment', async () => {
		const realCrypto = globalThis.crypto;
		vi.stubGlobal('crypto', { getRandomValues: realCrypto.getRandomValues.bind(realCrypto) });
		vi.stubGlobal('fetch', async () => Response.json({ name: 'demo' }));

		const a = await clusterStore.addCluster('https://demo.localhost:16443', 'token');
		const b = await clusterStore.addCluster('https://demo.localhost:16443', 'token');

		expect(a.id).toMatch(/^[0-9a-f]{32}$/);
		expect(b.id).not.toBe(a.id);
	});
});

const cluster = (id: string, extra: Partial<CustomCluster> = {}): CustomCluster => ({
	id,
	server: `https://${id}:6443`,
	token: `token-${id}`,
	name: id,
	skipTLSVerify: true,
	...extra
});

describe('cluster storage', () => {
	const old = cluster('old'); // saved before the remember flags existed
	const noToken = cluster('no-token', { rememberToken: false });
	const tabOnly = cluster('tab-only', { rememberServer: false });

	it('keeps unremembered tokens and clusters out of localStorage', () => {
		const { local, session } = splitForStorage([old, noToken, tabOnly]);
		expect(local).toEqual([old, { ...noToken, token: '' }]);
		expect(session).toEqual([noToken, tabOnly]);
	});

	it('restores the full list in the same tab', () => {
		const { local, session } = splitForStorage([old, noToken, tabOnly]);
		expect(mergeFromStorage(local, session)).toEqual([old, noToken, tabOnly]);
	});

	it('forgets them in a new session', () => {
		const { local } = splitForStorage([old, noToken, tabOnly]);
		expect(mergeFromStorage(local, [])).toEqual([old, { ...noToken, token: '' }]);
	});
});
