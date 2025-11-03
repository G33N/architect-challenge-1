/// <reference types="cypress" />

describe('Auth - Register Flow', () => {
  beforeEach(() => {
    cy.clearAuth();
    cy.visit('/register');
  });

  it('should display register page correctly', () => {
    cy.contains('h2', 'Create account').should('be.visible');
    cy.get('input[name="username"]').should('be.visible');
    cy.get('input[name="email"]').should('be.visible');
    cy.get('input[name="password"]').should('be.visible');
    cy.get('button[type="submit"]').should('be.visible').and('contain', 'Create account');
    cy.get('a[href="/login"]').should('be.visible').and('contain', 'sign in to your existing account');
  });

  it('should show validation errors for empty fields', () => {
    cy.get('button[type="submit"]').click();
    
    cy.get('input[name="username"]:invalid').should('exist');
    cy.get('input[name="email"]:invalid').should('exist');
    cy.get('input[name="password"]:invalid').should('exist');
  });

  it('should show error for username too short', () => {
    cy.get('input[name="username"]').type('ab');
    cy.get('input[name="username"]').blur();
    cy.get('input[name="email"]').type('test@example.com');
    cy.get('input[name="password"]').type('Test1234');
    cy.get('button[type="submit"]').click();
    
    cy.contains('Username must be at least 3 characters', { timeout: 3000 }).should('be.visible');
  });

  it('should show error for username too long', () => {
    const longUsername = 'a'.repeat(51);
    cy.get('input[name="username"]').type(longUsername);
    cy.get('input[name="username"]').blur();
    cy.get('input[name="email"]').type('test@example.com');
    cy.get('input[name="password"]').type('Test1234');
    cy.get('button[type="submit"]').click();
    
    cy.contains('Username must be at most 50 characters', { timeout: 3000 }).should('be.visible');
  });

  it('should show error for invalid email format', () => {
    cy.get('input[name="username"]').type('testuser');
    cy.get('input[name="email"]').type('invalid-email');
    cy.get('input[name="email"]').blur();
    cy.get('input[name="password"]').type('Test1234');
    cy.get('button[type="submit"]').click();
    
    cy.contains('Please enter a valid email address', { timeout: 3000 }).should('be.visible');
  });

  it('should show error for weak password (no uppercase)', () => {
    cy.get('input[name="username"]').type('testuser');
    cy.get('input[name="email"]').type('test@example.com');
    cy.get('input[name="password"]').type('test1234');
    cy.get('input[name="password"]').blur();
    cy.get('button[type="submit"]').click();
    
    cy.contains('Password must contain uppercase, lowercase, and number', { timeout: 3000 }).should('be.visible');
  });

  it('should show error for weak password (no lowercase)', () => {
    cy.get('input[name="username"]').type('testuser');
    cy.get('input[name="email"]').type('test@example.com');
    cy.get('input[name="password"]').type('TEST1234');
    cy.get('input[name="password"]').blur();
    cy.get('button[type="submit"]').click();
    
    cy.contains('Password must contain uppercase, lowercase, and number', { timeout: 3000 }).should('be.visible');
  });

  it('should show error for weak password (no number)', () => {
    cy.get('input[name="username"]').type('testuser');
    cy.get('input[name="email"]').type('test@example.com');
    cy.get('input[name="password"]').type('TestPassword');
    cy.get('input[name="password"]').blur();
    cy.get('button[type="submit"]').click();
    
    cy.contains('Password must contain uppercase, lowercase, and number', { timeout: 3000 }).should('be.visible');
  });

  it('should show error for short password', () => {
    cy.get('input[name="username"]').type('testuser');
    cy.get('input[name="email"]').type('test@example.com');
    cy.get('input[name="password"]').type('Test1');
    cy.get('input[name="password"]').blur();
    cy.get('button[type="submit"]').click();
    
    cy.contains('Password must be at least 8 characters', { timeout: 3000 }).should('be.visible');
  });

  it('should navigate to login page when clicking login link', () => {
    cy.get('a[href="/login"]').click();
    cy.url().should('include', '/login');
    cy.contains('h2', 'Sign in').should('be.visible');
  });

  it('should show error message for duplicate email', () => {
    cy.intercept('POST', '**/auth/register', {
      statusCode: 409,
      body: {
        success: false,
        error: {
          code: 'CONFLICT',
          message: 'Email already exists',
        },
      },
    }).as('registerRequest');

    cy.get('input[name="username"]').type('newuser');
    cy.get('input[name="email"]').type('existing@example.com');
    cy.get('input[name="password"]').type('Test1234');
    cy.get('button[type="submit"]').click();

    cy.wait('@registerRequest', { timeout: 10000 });
    cy.contains('Email already exists', { timeout: 3000 }).should('be.visible');
    cy.url().should('include', '/register');
  });

  it('should show error message for duplicate username', () => {
    cy.intercept('POST', '**/auth/register', {
      statusCode: 409,
      body: {
        success: false,
        error: {
          code: 'CONFLICT',
          message: 'Username already exists',
        },
      },
    }).as('registerRequest');

    cy.get('input[name="username"]').type('existinguser');
    cy.get('input[name="email"]').type('new@example.com');
    cy.get('input[name="password"]').type('Test1234');
    cy.get('button[type="submit"]').click();

    cy.wait('@registerRequest', { timeout: 10000 });
    cy.contains('Username already exists', { timeout: 3000 }).should('be.visible');
    cy.url().should('include', '/register');
  });

  it('should successfully register with valid credentials', () => {
    const username = 'newuser';
    const email = 'newuser@example.com';
    const password = 'Test1234';

    cy.intercept('POST', '**/auth/register', {
      statusCode: 201,
      body: {
        success: true,
        data: {
          user: {
            id: '456',
            username: username,
            email: email,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          accessToken: 'mock-access-token',
          refreshToken: 'mock-refresh-token',
        },
      },
    }).as('registerRequest');

    cy.get('input[name="username"]').type(username);
    cy.get('input[name="email"]').type(email);
    cy.get('input[name="password"]').type(password);
    cy.get('button[type="submit"]').click();

    cy.wait('@registerRequest', { timeout: 10000 });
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

    cy.visit('/register');
    cy.wait('@getProfile');
    cy.url().should('include', '/dashboard');
  });

  it('should show loading state during registration', () => {
    cy.intercept('POST', '**/auth/register', {
      delay: 1000,
      statusCode: 201,
      body: {
        success: true,
        data: {
          user: { id: '123', username: 'test', email: 'test@example.com', createdAt: '', updatedAt: '' },
          accessToken: 'token',
          refreshToken: 'refresh',
        },
      },
    }).as('registerRequest');

    cy.get('input[name="username"]').type('testuser');
    cy.get('input[name="email"]').type('test@example.com');
    cy.get('input[name="password"]').type('Test1234');
    cy.get('button[type="submit"]').click();

    cy.get('button[type="submit"]').should('be.disabled');
    cy.contains('Loading', { timeout: 2000 }).should('be.visible');
    cy.wait('@registerRequest');
  });
});

