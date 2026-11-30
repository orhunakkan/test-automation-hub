import type { Locator, Page } from '@playwright/test';

export class MyBooksPage {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async open() {
    await this.page.goto('/account/books');
    await this.page.waitForFunction(() => document.documentElement.dataset.hydrated === 'true');
  }

  book(title: string): Locator {
    return this.page.getByRole('link', { name: title, exact: true });
  }
}
