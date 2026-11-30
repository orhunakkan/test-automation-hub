import type { Locator, Page } from '@playwright/test';

export class HomePage {
  readonly signInLink: Locator;

  constructor(page: Page) {
    this.signInLink = page.getByRole('banner').getByRole('link', { name: 'Sign in' });
  }
}
