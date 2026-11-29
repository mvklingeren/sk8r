import { afterEach, describe, expect, it, vi } from 'vitest';
import { clusterStore } from './cluster';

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
