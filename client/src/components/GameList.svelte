<script lang="ts">
    import { onMount } from "svelte";
    import GameCard from "./GameCard.svelte";
    import GameFilter from "./GameFilter.svelte";
    import LoadingSkeleton from "./LoadingSkeleton.svelte";
    import ErrorMessage from "./ErrorMessage.svelte";
    import EmptyState from "./EmptyState.svelte";

    interface Game {
        id: number;
        title: string;
        description: string;
        publisher?: { id: number; name: string };
        category?: { id: number; name: string };
        publisher_name?: string;
        category_name?: string;
    }

    interface FilterOption {
        id: number;
        name: string;
    }

    let { games = $bindable([]) }: { games?: Game[] } = $props();
    let loading = $state(true);
    let error = $state<string | null>(null);
    
    // Filter state
    let categories = $state<FilterOption[]>([]);
    let publishers = $state<FilterOption[]>([]);
    let selectedCategoryId = $state<number | null>(null);
    let selectedPublisherId = $state<number | null>(null);

    // Read initial filter values from URL
    function getInitialFilters() {
        if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search);
            const categoryId = params.get('category_id');
            const publisherId = params.get('publisher_id');
            selectedCategoryId = categoryId ? parseInt(categoryId) : null;
            selectedPublisherId = publisherId ? parseInt(publisherId) : null;
        }
    }

    // Update URL with filter values
    function updateUrl(categoryId: number | null, publisherId: number | null) {
        if (typeof window !== 'undefined') {
            const params = new URLSearchParams();
            if (categoryId) params.set('category_id', categoryId.toString());
            if (publisherId) params.set('publisher_id', publisherId.toString());
            
            const newUrl = params.toString() 
                ? `${window.location.pathname}?${params.toString()}`
                : window.location.pathname;
            window.history.pushState({}, '', newUrl);
        }
    }

    const fetchGames = async () => {
        loading = true;
        try {
            // Build URL with filter parameters
            const params = new URLSearchParams();
            if (selectedCategoryId) params.set('category_id', selectedCategoryId.toString());
            if (selectedPublisherId) params.set('publisher_id', selectedPublisherId.toString());
            
            const url = params.toString() ? `/api/games?${params.toString()}` : '/api/games';
            const response = await fetch(url);
            
            if(response.ok) {
                const data = await response.json();
                // Map nested objects to flat properties for GameCard compatibility
                games = data.map((game: Game) => ({
                    ...game,
                    publisher_name: game.publisher?.name,
                    category_name: game.category?.name
                }));
            } else {
                error = `Failed to fetch data: ${response.status} ${response.statusText}`;
            }
        } catch (err) {
            error = `Error: ${err instanceof Error ? err.message : String(err)}`;
        } finally {
            loading = false;
        }
    };

    const fetchFilterOptions = async () => {
        try {
            const [categoriesRes, publishersRes] = await Promise.all([
                fetch('/api/categories'),
                fetch('/api/publishers')
            ]);
            
            if (categoriesRes.ok) {
                categories = await categoriesRes.json();
            }
            if (publishersRes.ok) {
                publishers = await publishersRes.json();
            }
        } catch (err) {
            console.error('Failed to fetch filter options:', err);
        }
    };

    function handleFilterChange(categoryId: number | null, publisherId: number | null) {
        selectedCategoryId = categoryId;
        selectedPublisherId = publisherId;
        updateUrl(categoryId, publisherId);
        fetchGames();
    }

    // Determine appropriate empty state message
    let emptyMessage = $derived(
        (selectedCategoryId !== null || selectedPublisherId !== null)
            ? "No games match your current filters. Try adjusting your selection."
            : "No games available at the moment."
    );

    onMount(() => {
        getInitialFilters();
        fetchFilterOptions();
        fetchGames();
    });
</script>

<div>
    <h2 class="text-2xl font-medium mb-6 text-slate-100">Featured Games</h2>
    
    <GameFilter 
        {categories}
        {publishers}
        {selectedCategoryId}
        {selectedPublisherId}
        onFilterChange={handleFilterChange}
    />
    
    {#if loading}
        <LoadingSkeleton count={6} />
    {:else if error}
        <ErrorMessage error={error} />
    {:else if games.length === 0}
        <EmptyState message={emptyMessage} />
    {:else}
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="games-grid">
            {#each games as game (game.id)}
                <GameCard {game} />
            {/each}
        </div>
    {/if}
</div>