import { test, expect } from '@playwright/test';

test.describe('Game Filtering Feature', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('games-grid')).toBeVisible();
  });

  test('should display filter controls on the homepage', async ({ page }) => {
    await test.step('Verify filter component is visible', async () => {
      await expect(page.getByTestId('game-filter')).toBeVisible();
    });

    await test.step('Verify category dropdown is present', async () => {
      const categoryFilter = page.getByTestId('category-filter');
      await expect(categoryFilter).toBeVisible();
      await expect(page.getByLabel('Category')).toBeVisible();
    });

    await test.step('Verify publisher dropdown is present', async () => {
      const publisherFilter = page.getByTestId('publisher-filter');
      await expect(publisherFilter).toBeVisible();
      await expect(page.getByLabel('Publisher')).toBeVisible();
    });
  });

  test('should filter games by category', async ({ page }) => {
    let initialGameCount: number;
    let selectedCategory: string;

    await test.step('Get initial game count', async () => {
      const gameCards = page.getByTestId('game-card');
      initialGameCount = await gameCards.count();
      expect(initialGameCount).toBeGreaterThan(0);
    });

    await test.step('Select a category from dropdown', async () => {
      const categoryFilter = page.getByTestId('category-filter');
      // Get the first non-empty option
      const options = categoryFilter.locator('option');
      const optionCount = await options.count();
      expect(optionCount).toBeGreaterThan(1); // At least "All Categories" + one real option
      
      // Select the second option (first real category)
      selectedCategory = await options.nth(1).textContent() ?? '';
      await categoryFilter.selectOption({ index: 1 });
    });

    await test.step('Verify URL updates with category filter', async () => {
      await expect(page).toHaveURL(/category_id=\d+/);
    });

    await test.step('Verify filtered games have matching category', async () => {
      const gameCards = page.getByTestId('game-card');
      const filteredCount = await gameCards.count();
      
      if (filteredCount > 0) {
        // Check that displayed games have the selected category
        const firstGameCategory = page.getByTestId('game-card').first().getByTestId('game-category');
        await expect(firstGameCategory).toContainText(selectedCategory);
      }
    });
  });

  test('should filter games by publisher', async ({ page }) => {
    let selectedPublisher: string;

    await test.step('Select a publisher from dropdown', async () => {
      const publisherFilter = page.getByTestId('publisher-filter');
      const options = publisherFilter.locator('option');
      const optionCount = await options.count();
      expect(optionCount).toBeGreaterThan(1);
      
      selectedPublisher = await options.nth(1).textContent() ?? '';
      await publisherFilter.selectOption({ index: 1 });
    });

    await test.step('Verify URL updates with publisher filter', async () => {
      await expect(page).toHaveURL(/publisher_id=\d+/);
    });

    await test.step('Verify filtered games have matching publisher', async () => {
      const gameCards = page.getByTestId('game-card');
      const filteredCount = await gameCards.count();
      
      if (filteredCount > 0) {
        const firstGamePublisher = page.getByTestId('game-card').first().getByTestId('game-publisher');
        await expect(firstGamePublisher).toContainText(selectedPublisher);
      }
    });
  });

  test('should filter games by both category and publisher', async ({ page }) => {
    await test.step('Select a category', async () => {
      const categoryFilter = page.getByTestId('category-filter');
      await categoryFilter.selectOption({ index: 1 });
      await expect(page).toHaveURL(/category_id=\d+/);
    });

    await test.step('Select a publisher', async () => {
      const publisherFilter = page.getByTestId('publisher-filter');
      await publisherFilter.selectOption({ index: 1 });
    });

    await test.step('Verify URL contains both filters', async () => {
      await expect(page).toHaveURL(/category_id=\d+/);
      await expect(page).toHaveURL(/publisher_id=\d+/);
    });
  });

  test('should clear filters and show all games', async ({ page }) => {
    let initialGameCount: number;

    await test.step('Get initial game count', async () => {
      const gameCards = page.getByTestId('game-card');
      initialGameCount = await gameCards.count();
    });

    await test.step('Apply a filter', async () => {
      const categoryFilter = page.getByTestId('category-filter');
      await categoryFilter.selectOption({ index: 1 });
      await expect(page).toHaveURL(/category_id=\d+/);
    });

    await test.step('Clear filters using clear button', async () => {
      const clearButton = page.getByTestId('clear-filters-button');
      await expect(clearButton).toBeVisible();
      await clearButton.click();
    });

    await test.step('Verify URL is cleared and all games are shown', async () => {
      await expect(page).not.toHaveURL(/category_id=/);
      await expect(page).not.toHaveURL(/publisher_id=/);
      
      const gameCards = page.getByTestId('game-card');
      await expect(gameCards).toHaveCount(initialGameCount);
    });
  });

  test('should show clear button only when filters are active', async ({ page }) => {
    await test.step('Verify clear button is hidden initially', async () => {
      await expect(page.getByTestId('clear-filters-button')).not.toBeVisible();
    });

    await test.step('Apply a filter', async () => {
      const categoryFilter = page.getByTestId('category-filter');
      await categoryFilter.selectOption({ index: 1 });
    });

    await test.step('Verify clear button appears', async () => {
      await expect(page.getByTestId('clear-filters-button')).toBeVisible();
    });

    await test.step('Clear the filter manually', async () => {
      const categoryFilter = page.getByTestId('category-filter');
      await categoryFilter.selectOption({ index: 0 }); // Select "All Categories"
    });

    await test.step('Verify clear button is hidden again', async () => {
      await expect(page.getByTestId('clear-filters-button')).not.toBeVisible();
    });
  });

  test('should persist filter state in URL for sharing', async ({ page }) => {
    await test.step('Apply filters', async () => {
      const categoryFilter = page.getByTestId('category-filter');
      await categoryFilter.selectOption({ index: 1 });
    });

    await test.step('Reload the page', async () => {
      await page.reload();
      await expect(page.getByTestId('games-grid')).toBeVisible();
    });

    await test.step('Verify filter is still applied after reload', async () => {
      const categoryFilter = page.getByTestId('category-filter');
      // The selected value should not be empty (meaning a filter is selected)
      const selectedValue = await categoryFilter.inputValue();
      expect(selectedValue).not.toBe('');
    });
  });

  test('should display helpful message when no games match filters', async ({ page }) => {
    await test.step('Navigate to page with impossible filter combination', async () => {
      // Use a non-existent category ID via URL
      await page.goto('/?category_id=99999');
    });

    await test.step('Verify empty state or no games shown', async () => {
      // Wait for the page to load and process the filter
      await expect(page.getByTestId('game-filter')).toBeVisible();
      
      // Either shows empty state message or grid with 0 cards
      const emptyStateVisible = await page.getByText(/no games match your current filters/i).isVisible().catch(() => false);
      const gameCards = page.getByTestId('game-card');
      const cardCount = await gameCards.count();
      
      // Either we have no cards, or we show an empty state message
      expect(emptyStateVisible || cardCount === 0).toBeTruthy();
    });
  });
});
