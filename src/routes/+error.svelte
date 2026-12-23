<script lang="ts">
	import { page } from '$app/state';
	import { AlertTriangle, Home } from '@lucide/svelte';
</script>

<div class="panel max-w-lg mx-auto my-16 p-8 text-center space-y-4">
	<div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger/15 text-danger">
		<AlertTriangle class="h-6 w-6" />
	</div>
	<h1 class="text-2xl font-semibold">Error {page.status}</h1>
	<p class="text-sm text-text-secondary">{page.error?.message ?? 'Something went wrong.'}</p>
	<a href="/" class="btn btn-primary">
		<Home class="h-4 w-4" />
		Back to Archive
	</a>
</div>
