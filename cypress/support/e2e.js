import './commands';

const app = window.top;
if (!app.document.head.querySelector('[data-hide-command-log-request]')) {
    const style = app.document.createElement('style');
    style.innerHTML =
        '.command-name-request, .command-name-xhr { display: none }';
    style.setAttribute('data-hide-command-log-request', '');
    app.document.head.appendChild(style);
}

Cypress.on('uncaught:exception', (err, runnable) => {
    console.warn('Uncaught exception:', err.message);

    if (err.message.includes('Bootstrap') ||
        err.message.includes('jQuery') ||
        err.message.includes('$ is not defined')) {
        return false;
    }

    return true;
});

beforeEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
});
