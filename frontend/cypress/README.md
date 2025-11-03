# E2E Tests with Cypress

This directory contains end-to-end tests for the Task Management application.

## Test Structure

```
cypress/
├── e2e/
│   └── auth/
│       ├── login.cy.ts          # Login flow tests
│       ├── register.cy.ts       # Registration flow tests
│       ├── navigation.cy.ts     # Navigation and routing tests
│       └── logout.cy.ts         # Logout flow tests
├── fixtures/
│   └── auth.json               # Test data fixtures
└── support/
    ├── commands.ts             # Custom Cypress commands
    └── e2e.ts                  # Support file imports
```

## Running Tests

### Prerequisites

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Start the development servers:**
   ```bash
   # From project root
   npm run db:up          # Start databases
   npm run dev            # Start all services (auth, tasks, frontend)
   ```

   Services should be running on:
   - Frontend: http://localhost:3000
   - Auth Service: http://localhost:3001
   - Tasks Service: http://localhost:3002

### Running Tests

**Open Cypress Test Runner (Interactive):**
```bash
npm run test:e2e:open
```

**Run tests headlessly:**
```bash
npm run test:e2e
```

**Run tests with browser visible:**
```bash
npm run test:e2e:headed
```

## Test Coverage

### Auth Module Tests

#### Login Flow (`login.cy.ts`)
- ✅ Display login page correctly
- ✅ Show validation errors for empty fields
- ✅ Show error for invalid email format
- ✅ Show error for short password
- ✅ Navigate to register page
- ✅ Show error for invalid credentials
- ✅ Successfully login with valid credentials
- ✅ Redirect to dashboard if already logged in
- ✅ Show loading state during login

#### Register Flow (`register.cy.ts`)
- ✅ Display register page correctly
- ✅ Show validation errors for empty fields
- ✅ Validate username length (min/max)
- ✅ Show error for invalid email format
- ✅ Validate password strength (uppercase, lowercase, number)
- ✅ Show error for short password
- ✅ Navigate to login page
- ✅ Show error for duplicate email
- ✅ Show error for duplicate username
- ✅ Successfully register with valid credentials
- ✅ Redirect to dashboard if already logged in
- ✅ Show loading state during registration

#### Navigation Flow (`navigation.cy.ts`)
- ✅ Redirect to login when accessing root without auth
- ✅ Redirect to dashboard when accessing root with auth
- ✅ Redirect authenticated users from login/register to dashboard
- ✅ Redirect unauthenticated users from dashboard to login
- ✅ Allow navigation between login and register pages

#### Logout Flow (`logout.cy.ts`)
- ✅ Display logout button when authenticated
- ✅ Display username when authenticated
- ✅ Logout and redirect to login
- ✅ Clear tokens after logout
- ✅ Prevent access to dashboard after logout

## Custom Commands

The following custom Cypress commands are available:

- `cy.login(email, password)` - Login with credentials
- `cy.register(username, email, password)` - Register new user
- `cy.logout()` - Logout current user
- `cy.clearAuth()` - Clear authentication tokens from localStorage

## Test Data

Test data is stored in `cypress/fixtures/auth.json`:
```json
{
  "validUser": {
    "username": "testuser",
    "email": "test@example.com",
    "password": "Test1234"
  },
  "invalidUser": {
    "email": "invalid@example.com",
    "password": "wrongpassword"
  },
  "newUser": {
    "username": "newuser",
    "email": "newuser@example.com",
    "password": "NewUser123"
  }
}
```

## Writing New Tests

1. Create test file in `cypress/e2e/` directory
2. Use descriptive test names following the pattern: `describe('Feature - Action', () => {})`
3. Mock API calls using `cy.intercept()` for consistent test results
4. Clean up state using `beforeEach()` hooks
5. Use custom commands when available for common actions

## Best Practices

1. **Isolation**: Each test should be independent and not rely on other tests
2. **Cleanup**: Always clear authentication state in `beforeEach()` hooks
3. **Mocking**: Mock API responses for predictable test results
4. **Assertions**: Use clear, specific assertions
5. **Selectors**: Prefer data attributes or stable selectors over CSS classes

