/// <reference types="cypress" />

describe('Auth - Login Flow', () => {
  beforeEach(() => {
    cy.clearAuth();
    cy.visit('/login');
  });

  it('should display login page correctly', () => {
    cy.contains('h2', 'Sign in').should('be.visible');
    cy.get('input[name="email"]').should('be.visible');
    cy.get('input[name="password"]').should('be.visible');
    cy.get('button[type="submit"]').should('be.visible').and('contain', 'Sign in');
    cy.get('a[href="/register"]').should('be.visible').and('contain', 'create a new account');
  });

  it('should show validation errors for empty fields', () => {
    cy.get('button[type="submit"]').click();
    
    cy.get('input[name="email"]:invalid').should('exist');
    cy.get('input[name="password"]:invalid').should('exist');
  });

  it('should show error for invalid email format', () => {
    cy.get('input[name="email"]').type('invalid-email');
    cy.get('input[name="email"]').blur();
    cy.get('input[name="password"]').type('password123');
    cy.get('button[type="submit"]').click();
    
    cy.contains('Please enter a valid email address', { timeout: 3000 }).should('be.visible');
  });

  it('should show error for short password', () => {
    cy.get('input[name="email"]').type('test@example.com');
    cy.get('input[name="password"]').type('short');
    cy.get('input[name="password"]').blur();
    cy.get('button[type="submit"]').click();
    
    cy.contains('Password must be at least 8 characters', { timeout: 3000 }).should('be.visible');
  });

  it('should navigate to register page when clicking register link', () => {
    cy.get('a[href="/register"]').click();
    cy.url().should('include', '/register');
    cy.contains('h2', 'Create account').should('be.visible');
  });

  it('should show error message for invalid credentials', () => {
    cy.intercept('POST', '**/auth/login', {
      statusCode: 401,
      body: {
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Invalid email or password',
        },
      },
    }).as('loginRequest');

    cy.get('input[name="email"]').type('wrong@example.com');
    cy.get('input[name="password"]').type('wrongpassword');
    cy.get('button[type="submit"]').click();

    cy.wait('@loginRequest', { timeout: 10000 });
    cy.contains('Invalid email or password', { timeout: 3000 }).should('be.visible');
    cy.url().should('include', '/login');
  });

  it('should successfully login with valid credentials', () => {
    const email = 'test@example.com';
    const password = 'Test1234';

    cy.intercept('POST', '**/auth/login', {
      statusCode: 200,
      body: {
        success: true,
        data: {
          user: {
            id: '123',
            username: 'testuser',
            email: email,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          accessToken: 'mock-access-token',
          refreshToken: 'mock-refresh-token',
        },
      },
    }).as('loginRequest');

    cy.get('input[name="email"]').type(email);
    cy.get('input[name="password"]').type(password);
    cy.get('button[type="submit"]').click();

    cy.wait('@loginRequest', { timeout: 10000 });
    cy.url({ timeout: 5000 }).should('include', '/dashboard');
    cy.window().its('localStorage').should('have.property', 'accessToken');
    cy.window().its('localStorage').should('have.property', 'refreshToken');
  });

  it('should redirect to dashboard if already logged in', () => {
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

  it('should show loading state during login', () => {
    cy.intercept('POST', '**/auth/login', {
      delay: 1000,
      statusCode: 200,
      body: {
        success: true,
        data: {
          user: { id: '123', username: 'test', email: 'test@example.com', createdAt: '', updatedAt: '' },
          accessToken: 'token',
          refreshToken: 'refresh',
        },
      },
    }).as('loginRequest');

    cy.get('input[name="email"]').type('test@example.com');
    cy.get('input[name="password"]').type('Test1234');
    cy.get('button[type="submit"]').click();

    cy.get('button[type="submit"]').should('be.disabled');
    cy.contains('Loading', { timeout: 2000 }).should('be.visible');
    cy.wait('@loginRequest');
  });
});

