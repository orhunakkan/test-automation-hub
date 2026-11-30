export class HomePage {
  signInLink() {
    return cy.get('[data-testid=home-header-sign-in]');
  }
}
