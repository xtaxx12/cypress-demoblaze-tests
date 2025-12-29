// ***********************************************************
// This file is processed and loaded automatically before test files.
// You can read more here: https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
import './commands';

// Alternatively you can use CommonJS syntax:
// require('./commands')

// Hide fetch/XHR requests from command log
const app = window.top;
if (!app.document.head.querySelector('[data-hide-command-log-request]')) {
    const style = app.document.createElement('style');
    style.innerHTML =
        '.command-name-request, .command-name-xhr { display: none }';
    style.setAttribute('data-hide-command-log-request', '');
    app.document.head.appendChild(style);
}

// Global error handler
Cypress.on('uncaught:exception', (err, runnable) => {
    // Demoblaze throws some errors that don't affect functionality
    // Log them but don't fail the test
    console.warn('Uncaught exception:', err.message);

    // Return false to prevent the error from failing the test
    // Only for known non-critical errors
    if (err.message.includes('Bootstrap') ||
        err.message.includes('jQuery') ||
        err.message.includes('$ is not defined')) {
        return false;
    }

    // Let other errors fail the test
    return true;
});

// Before each test hook
beforeEach(() => {
    // Clear cookies and local storage
    cy.clearCookies();
    cy.clearLocalStorage();
});
