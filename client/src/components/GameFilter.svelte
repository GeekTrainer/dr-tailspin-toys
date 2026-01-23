<script lang="ts">
    interface FilterOption {
        id: number;
        name: string;
    }

    interface Props {
        categories: FilterOption[];
        publishers: FilterOption[];
        selectedCategoryId: number | null;
        selectedPublisherId: number | null;
        onFilterChange: (categoryId: number | null, publisherId: number | null) => void;
    }

    let { 
        categories, 
        publishers, 
        selectedCategoryId, 
        selectedPublisherId, 
        onFilterChange 
    }: Props = $props();

    function handleCategoryChange(event: Event) {
        const target = event.target as HTMLSelectElement;
        const value = target.value ? parseInt(target.value) : null;
        onFilterChange(value, selectedPublisherId);
    }

    function handlePublisherChange(event: Event) {
        const target = event.target as HTMLSelectElement;
        const value = target.value ? parseInt(target.value) : null;
        onFilterChange(selectedCategoryId, value);
    }

    function clearFilters() {
        onFilterChange(null, null);
    }

    let hasActiveFilters = $derived(selectedCategoryId !== null || selectedPublisherId !== null);
</script>

<div class="mb-6 p-4 bg-slate-800/60 backdrop-blur-sm rounded-xl border border-slate-700/50" data-testid="game-filter">
    <div class="flex flex-wrap gap-4 items-end">
        <div class="flex-1 min-w-[200px]">
            <label for="category-filter" class="block text-sm font-medium text-slate-300 mb-2">
                Category
            </label>
            <select
                id="category-filter"
                class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                value={selectedCategoryId ?? ''}
                onchange={handleCategoryChange}
                data-testid="category-filter"
            >
                <option value="">All Categories</option>
                {#each categories as category (category.id)}
                    <option value={category.id}>{category.name}</option>
                {/each}
            </select>
        </div>

        <div class="flex-1 min-w-[200px]">
            <label for="publisher-filter" class="block text-sm font-medium text-slate-300 mb-2">
                Publisher
            </label>
            <select
                id="publisher-filter"
                class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                value={selectedPublisherId ?? ''}
                onchange={handlePublisherChange}
                data-testid="publisher-filter"
            >
                <option value="">All Publishers</option>
                {#each publishers as publisher (publisher.id)}
                    <option value={publisher.id}>{publisher.name}</option>
                {/each}
            </select>
        </div>

        {#if hasActiveFilters}
            <button
                type="button"
                class="px-4 py-2 bg-slate-700 hover:bg-slate-600 border border-slate-600 rounded-lg text-slate-300 hover:text-slate-100 transition-colors flex items-center gap-2"
                onclick={clearFilters}
                data-testid="clear-filters-button"
            >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
                </svg>
                Clear Filters
            </button>
        {/if}
    </div>
</div>
