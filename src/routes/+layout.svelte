<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import Sidebar from '#lib/components/Sidebar.svelte';
	import GlobalSearch from '#lib/components/GlobalSearch.svelte';
	import { onMount } from 'svelte';
	import { darkMode } from '#lib/stores/darkMode.js';
	import { page } from '$app/state';

	let { children } = $props();

	// Check if we're on a patterns page (no padding needed)
	let isPatternPage = $derived(page.url.pathname.startsWith('/patterns'));
	let searchOpen = $state(false);

	onMount(() => {
		// Initialize dark mode on mount
		darkMode.initialize();

		function handleKeydown(event: KeyboardEvent) {
			// Ctrl+K or Cmd+K to open search
			if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
				event.preventDefault();
				searchOpen = true;
			}
		}

		document.addEventListener('keydown', handleKeydown);

		return () => {
			document.removeEventListener('keydown', handleKeydown);
		};
	});

	function closeSearch() {
		searchOpen = false;
	}
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="flex h-screen bg-gray-50 transition-colors duration-200 dark:bg-neutral-950">
	<Sidebar />
	<main class="flex-1 overflow-auto dark:text-neutral-100">
		<div class={isPatternPage ? '' : 'p-6'}>
			{@render children()}
		</div>
	</main>

	<!-- Global Search -->
	<GlobalSearch isOpen={searchOpen} onClose={closeSearch} />
</div>
