import { test, expect, member, admin } from '../../fixtures/index.js';
import { HomePage } from '../../pages/home-page.js';
import { LibraryPage } from '../../pages/library-page.js';

test('member signs out', async ({ page, signIn }) => {
  const libraryPage = new LibraryPage(page);
  const homePage = new HomePage(page);
  await signIn(member);
  await libraryPage.open();
  await libraryPage.signOut();
  await expect(homePage.signInLink).toBeVisible();
});

test('admin signs out', async ({ page, signIn }) => {
  const libraryPage = new LibraryPage(page);
  const homePage = new HomePage(page);
  await signIn(admin);
  await libraryPage.open();
  await libraryPage.signOut();
  await expect(homePage.signInLink).toBeVisible();
});
