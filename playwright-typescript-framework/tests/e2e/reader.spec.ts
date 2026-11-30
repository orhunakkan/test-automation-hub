import { test, expect, member } from '../../fixtures/index.js';
import { BookPage } from '../../pages/book-page.js';
import { ReaderPage } from '../../pages/reader-page.js';

test.use({ storageState: member.authFile });

test('start reading', async ({ page, memberBookId }) => {
  const bookPage = new BookPage(page);
  const readerPage = new ReaderPage(page);
  await bookPage.open(`/account/books/${memberBookId}`);
  await bookPage.startReading.click();
  await expect(readerPage.pageLabel).toContainText('Chapter 1 · Page');
});

test('turn a page', async ({ page, memberBookId }) => {
  const readerPage = new ReaderPage(page);
  await readerPage.open(`/read/u-${memberBookId}/chapter-1`);
  await expect(readerPage.pageLabel).toContainText('Chapter 1 · Page 1 of');
  await readerPage.nextPage.click();
  await expect(readerPage.pageLabel).toContainText('Chapter 1 · Page 2 of');
});
