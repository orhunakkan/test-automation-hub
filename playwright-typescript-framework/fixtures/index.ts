import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { test as base, expect } from '@playwright/test';
import { MyBooksPage } from '../pages/my-books-page.js';

export type User = { username: string; password: string; authFile: string };

type BookContent = { book: { title: string }; chapters: object[] };

const content: BookContent = JSON.parse(readFileSync(new URL('./pride-and-prejudice.json', import.meta.url), 'utf8'));

export const memberBook = {
  title: content.book.title,
  idFile: 'playwright/.auth/member-book.json',
};

export const member: User = {
  username: process.env.MEMBER_USERNAME!,
  password: process.env.MEMBER_PASSWORD!,
  authFile: 'playwright/.auth/member.json',
};

export const admin: User = {
  username: process.env.ADMIN_USERNAME!,
  password: process.env.ADMIN_PASSWORD!,
  authFile: 'playwright/.auth/admin.json',
};

type Fixtures = {
  signIn: (user: User) => Promise<void>;
  memberToken: string;
  seedMemberBook: () => Promise<string>;
  memberBookId: string;
  axeViolations: () => Promise<string[]>;
};

export const test = base.extend<Fixtures>({
  signIn: async ({ context, baseURL }, use) => {
    await use(async (user) => {
      const response = await context.request.post('/login', {
        form: { username: user.username, password: user.password },
        headers: { Origin: new URL(baseURL!).origin },
        maxRedirects: 0,
      });
      const location = response.headers()['location'];
      if (location !== '/library') {
        throw new Error(`Sign-in failed: POST /login returned ${response.status()}, redirecting to ${location}`);
      }
    });
  },
  memberToken: async ({ request }, use) => {
    const response = await request.post('/api/tokens', {
      data: { username: member.username, password: member.password, name: `api-test-${Date.now()}`, expiresInDays: 1 },
    });
    if (response.status() !== 201) {
      throw new Error(`Token creation failed: POST /api/tokens returned ${response.status()}`);
    }
    const { token } = await response.json();
    await use(token);
    await request.post('/api/tokens/current', {
      data: { intent: 'revoke' },
      headers: { Authorization: `Bearer ${token}` },
    });
  },
  seedMemberBook: async ({ page, baseURL }, use) => {
    await use(async () => {
      const myBooksPage = new MyBooksPage(page);
      await myBooksPage.open();
      const book = myBooksPage.book(memberBook.title);
      if ((await book.count()) > 0) {
        return (await book.first().getAttribute('data-key'))!;
      }
      const headers = { Origin: new URL(baseURL!).origin };
      const started = await page.request.post('/account/books/new', { data: content.book, headers });
      if (started.status() !== 201) {
        throw new Error(`Book import failed: POST /account/books/new returned ${started.status()}`);
      }
      const { id } = await started.json();
      for (const [position, chapter] of content.chapters.entries()) {
        const uploaded = await page.request.post(`/account/books/${id}/chapters/${position}`, { data: chapter, headers });
        if (!uploaded.ok()) {
          throw new Error(`Book import failed: POST /account/books/${id}/chapters/${position} returned ${uploaded.status()}`);
        }
      }
      const finished = await page.request.post(`/account/books/${id}/finish`, { headers });
      if (!finished.ok()) {
        throw new Error(`Book import failed: POST /account/books/${id}/finish returned ${finished.status()}`);
      }
      return id;
    });
  },
  memberBookId: async ({}, use) => {
    const { id } = JSON.parse(await readFile(memberBook.idFile, 'utf8'));
    await use(id);
  },
  axeViolations: async ({ page }, use) => {
    await use(async () => {
      await page.waitForFunction(
        () =>
          document.documentElement.dataset.hydrated === 'true' &&
          document
            .getAnimations()
            .every((animation) => animation.playState !== 'running' || !(animation.effect as KeyframeEffect | null)?.getKeyframes().some((frame) => 'opacity' in frame || 'transform' in frame)),
      );
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      return violations.map(
        (violation) =>
          `${violation.id} (${violation.impact}): ${violation.help} at ${violation.nodes
            .slice(0, 5)
            .map((node) => node.target.join(' '))
            .join(', ')}`,
      );
    });
  },
});

export { expect };
