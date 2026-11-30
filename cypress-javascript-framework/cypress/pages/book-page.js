export class BookPage {
  open(path) {
    cy.visit(path);
    cy.document().its('documentElement.dataset.hydrated');
  }

  title() {
    return cy.get('[data-testid=private-book-title]');
  }

  startReading() {
    return cy.get('[data-testid=book-start-reading]');
  }
}
