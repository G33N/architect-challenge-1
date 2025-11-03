/// <reference types="cypress" />

describe('Auth - Navigation Flow', () => {
  beforeEach(() => {
    cy.clearAuth();
  });

  it('should redirect to login when accessing root path without auth', () => {
    cy.visit('/');
    cy.url().should('include', '/login');
  });

  it('should redirect to dashboard when accessing root path with auth', () => {
    cy.window().then((win) => {
      win.localStorage.setItem('accessToken', 'mock-token');
    });

    cy.intercept('GET', '**/auth/profile', {
      statusCode: 200,
      body: {
        success: true,
        data: {
          id: '123',
          username: 'testuser',
          email: 'test@example.com',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      },
    }).as('getProfile');

    cy.visit('/');
    cy.wait('@getProfile', { timeout: 10000 });
    cy.url({ timeout: 5000 }).should('include', '/dashboard');
  });

  it('should redirect to dashboard when accessing login page with auth', () => {
    cy.window().then((win) => {
      win.localStorage.setItem('accessToken', 'mock-token');
    });

    cy.intercept('GET', '**/auth/profile', {
      statusCode: 200,
      body: {
        success: true,
        data: {
          id: '123',
          username: 'testuser',
          email: 'test@example.com',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      },
    }).as('getProfile');

    cy.visit('/login');
    cy.wait('@getProfile');
    cy.url().should('include', '/dashboard');
  });

  it('should redirect to dashboard when accessing register page with auth', () => {
    cy.window().then((win) => {
      win.localStorage.setItem('accessToken', 'mock-token');
    });

    cy.intercept('GET', '**/auth/profile', {
      statusCode: 200,
      body: {
        success: true,
        data: {
          id: '123',
          username: 'testuser',
          email: 'test@example.com',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      },
    }).as('getProfile');

    cy.visit('/register');
    cy.wait('@getProfile');
    cy.url().should('include', '/dashboard');
  });

  it('should redirect to login when accessing dashboard without auth', () => {
    cy.visit('/dashboard');
    cy.url().should('include', '/login');
  });

  it('should allow navigation between login and register', () => {
    cy.visit('/login');
    cy.contains('a', 'create a new account').click();
    cy.url().should('include', '/register');

    cy.contains('a', 'sign in to your existing account').click();
    cy.url().should('include', '/login');
  });
});

