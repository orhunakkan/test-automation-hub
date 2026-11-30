import { HomePage } from '../../pages/home-page.js';
import { LibraryPage } from '../../pages/library-page.js';

describe('sign out', () => {
  it('member signs out', () => {
    const libraryPage = new LibraryPage();
    const homePage = new HomePage();
    cy.signIn('member');
    libraryPage.open();
    libraryPage.signOut();
    homePage.signInLink().should('be.visible');
  });

  it('admin signs out', () => {
    const libraryPage = new LibraryPage();
    const homePage = new HomePage();
    cy.signIn('admin');
    libraryPage.open();
    libraryPage.signOut();
    homePage.signInLink().should('be.visible');
  });
});
