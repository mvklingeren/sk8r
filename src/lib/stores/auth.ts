import { get } from 'svelte/store';
import { browser } from '$app/env';
import { clusterStore } from './cluster';

const createAuthStore = () => {
	// Older versions copied the active token here; tokens now live only with their cluster
	if (browser) localStorage.removeItem('k8s-token');

	return {
		// Get current token from the current custom cluster
		getCurrentToken: (): string | null => {
			const state = get(clusterStore);
			if (state.currentCustomClusterId) {
				const cluster = state.customClusters.find((c) => c.id === state.currentCustomClusterId);
				if (cluster) {
					return cluster.token;
				}
			}
			return null;
		},
		// Get current server URL from the current custom cluster
		getCurrentServer: (): string | null => {
			const state = get(clusterStore);
			if (state.currentCustomClusterId) {
				const cluster = state.customClusters.find((c) => c.id === state.currentCustomClusterId);
				if (cluster) {
					return cluster.server;
				}
			}
			return null;
		},
		// Get skipTLSVerify setting from the current custom cluster
		getSkipTLSVerify: (): boolean => {
			const state = get(clusterStore);
			if (state.currentCustomClusterId) {
				const cluster = state.customClusters.find((c) => c.id === state.currentCustomClusterId);
				if (cluster) {
					return cluster.skipTLSVerify ?? true;
				}
			}
			return true; // Default to true for backward compatibility
		}
	};
};

export const authToken = createAuthStore();
