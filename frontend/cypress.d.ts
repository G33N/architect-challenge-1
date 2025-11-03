/// <reference types="cypress" />

declare global {
  namespace Cypress {
    interface Chainable {
      login(email: string, password: string): Chainable<void>;
      register(username: string, email: string, password: string): Chainable<void>;
      logout(): Chainable<void>;
      clearAuth(): Chainable<void>;
    }
  }
}

export {};
