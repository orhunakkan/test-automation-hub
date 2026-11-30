import type { Locator, Page } from '@playwright/test';

export class BookPage {
  private readonly page: Page;
  readonly title: Locator;
  readonly startReading: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.startReading = page.getByRole('link', { name: /^(Start|Continue) reading$/ });
  }

  async open(path: string) {
    await this.page.goto(path);
    await this.page.waitForFunction(() => document.documentElement.dataset.hydrated === 'true');
  }
}
