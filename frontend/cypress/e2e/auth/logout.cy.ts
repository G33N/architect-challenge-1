/// <reference types="cypress" />

describe('Auth - Logout Flow', () => {
  beforeEach(() => {
    cy.clearAuth();
    
    cy.window().then((win) => {
      win.localStorage.setItem('accessToken', 'mock-access-token');
      win.localStorage.setItem('refreshToken', 'mock-refresh-token');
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
  });

  it('should display logout button when authenticated', () => {
    cy.visit('/dashboard');
    cy.wait('@getProfile');
    cy.contains('button', 'Logout').should('be.visible');
  });

  it('should display username when authenticated', () => {
    cy.visit('/dashboard');
    cy.wait('@getProfile');
    cy.contains('testuser').should('be.visible');
  });

  it('should logout and redirect to login', () => {
    cy.visit('/dashboard');
    cy.wait('@getProfile', { timeout: 10000 });
    
    cy.contains('button', 'Logout').should('be.visible').click();
    
    cy.url({ timeout: 5000 }).should('include', '/login');
    cy.window().its('localStorage').should('not.have.property', 'accessToken');
    cy.window().its('localStorage').should('not.have.property', 'refreshToken');
  });

  it('should clear tokens after logout', () => {
    cy.visit('/dashboard');
    cy.wait('@getProfile', { timeout: 10000 });
    
    cy.window().its('localStorage').should('have.property', 'accessToken');
    cy.window().its('localStorage').should('have.property', 'refreshToken');
    
    cy.contains('button', 'Logout').should('be.visible').click();
    
    cy.window().its('localStorage').then((storage) => {
      expect(storage.getItem('accessToken')).to.be.null;
      expect(storage.getItem('refreshToken')).to.be.null;
    });
  });

  it('should prevent access to dashboard after logout', () => {
    cy.visit('/dashboard');
    cy.wait('@getProfile', { timeout: 10000 });
    
    cy.contains('button', 'Logout').should('be.visible').click();
    cy.url({ timeout: 5000 }).should('include', '/login');
    
    cy.visit('/dashboard');
    cy.url({ timeout: 5000 }).should('include', '/login');
  });
});

