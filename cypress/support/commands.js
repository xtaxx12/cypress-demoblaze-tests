import { faker } from '@faker-js/faker';

Cypress.Commands.add('generateRandomUser', () => {
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 8);

    return cy.wrap({
        username: `testuser_${timestamp}_${randomId}`,
        password: faker.internet.password({ length: 12, memorable: true })
    });
});

Cypress.Commands.add('apiSignup', (username, password) => {
    const apiUrl = Cypress.env('apiUrl');

    return cy.request({
        method: 'POST',
        url: `${apiUrl}/signup`,
        body: {
            username: username,
            password: password
        },
        failOnStatusCode: false,
        timeout: Cypress.env('apiTimeout') || 10000
    });
});

Cypress.Commands.add('apiLogin', (username, password) => {
    const apiUrl = Cypress.env('apiUrl');

    return cy.request({
        method: 'POST',
        url: `${apiUrl}/login`,
        body: {
            username: username,
            password: password
        },
        failOnStatusCode: false,
        timeout: Cypress.env('apiTimeout') || 10000
    });
});

Cypress.Commands.add('waitAndClick', (selector, timeout = 10000) => {
    cy.get(selector, { timeout })
        .should('be.visible')
        .click();
});

Cypress.Commands.add('safeType', (selector, text) => {
    cy.get(selector)
        .should('be.visible')
        .clear()
        .type(text, { delay: 50 });
});

Cypress.Commands.add('addProductToCart', (productName) => {
    cy.visit('/');
    cy.get('#tbodyid .card', { timeout: 15000 }).should('have.length.at.least', 1);

    cy.get('#tbodyid')
        .contains('.card-title a', productName)
        .click();

    cy.get('.name', { timeout: 10000 }).should('be.visible');
    cy.on('window:alert', () => true);
    cy.get('a.btn-success').contains('Add to cart').click();
    cy.wait(2000);
});

Cypress.Commands.add('verifyAlert', (expectedText) => {
    cy.on('window:alert', (text) => {
        expect(text).to.contains(expectedText);
    });
});

Cypress.Commands.add('logStep', (stepDescription) => {
    cy.log(`**STEP:** ${stepDescription}`);
    cy.task('log', `[TEST STEP] ${stepDescription}`);
});
