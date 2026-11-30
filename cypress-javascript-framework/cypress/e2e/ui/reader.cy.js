import { BookPage } from '../../pages/book-page.js';
import { ReaderPage } from '../../pages/reader-page.js';

describe('reader', () => {
  it('start reading', () => {
    const bookPage = new BookPage();
    const readerPage = new ReaderPage();
    cy.signIn('member');
    cy.memberBookId().then((id) => cy.visit(`/account/books/${id}`));
    bookPage.startReading().click();
    readerPage.pageLabel().should('contain.text', 'Chapter 1 · Page');
  });

  it('turn a page', () => {
    const readerPage = new ReaderPage();
    cy.signIn('member');
    cy.memberBookId().then((id) => cy.visit(`/read/u-${id}/chapter-1`));
    readerPage.pageLabel().should('contain.text', 'Chapter 1 · Page 1 of');
    readerPage.nextPage().click();
    readerPage.pageLabel().should('contain.text', 'Chapter 1 · Page 2 of');
  });
});
