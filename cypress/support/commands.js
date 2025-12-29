// ***********************************************
// Custom Cypress Commands
// https://on.cypress.io/custom-commands
// ***********************************************

import { faker } from '@faker-js/faker';

/**
 * Custom command to generate random user credentials
 * @example cy.generateRandomUser().then(user => { ... })
 */
Cypress.Commands.add('generateRandomUser', () => {
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 8);

    return cy.wrap({
        username: `testuser_${timestamp}_${randomId}`,
        password: faker.internet.password({ length: 12, memorable: true })
    });
});

/**
 * Custom command for API signup
 * @param {string} username 
 * @param {string} password 
 * @example cy.apiSignup('user', 'pass')
 */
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

/**
 * Custom command for API login
 * @param {string} username 
 * @param {string} password 
 * @example cy.apiLogin('user', 'pass')
 */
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

/**
 * Custom command to wait for element and perform action
 * @param {string} selector - CSS selector
 * @param {number} timeout - Timeout in ms
 * @example cy.waitAndClick('#myButton')
 */
Cypress.Commands.add('waitAndClick', (selector, timeout = 10000) => {
    cy.get(selector, { timeout })
        .should('be.visible')
        .click();
});

/**
 * Custom command to safely type into an input
 * @param {string} selector - CSS selector
 * @param {string} text - Text to type
 * @example cy.safeType('#input', 'text')
 */
Cypress.Commands.add('safeType', (selector, text) => {
    cy.get(selector)
        .should('be.visible')
        .clear()
        .type(text, { delay: 50 });
});

/**
 * Custom command to add product to cart by name
 * @param {string} productName - Name of the product
 * @example cy.addProductToCart('Samsung galaxy s6')
 */
Cypress.Commands.add('addProductToCart', (productName) => {
    // Navigate to home if not already there
    cy.visit('/');

    // Wait for products to load
    cy.get('#tbodyid .card', { timeout: 15000 }).should('have.length.at.least', 1);

    // Click on the product
    cy.get('#tbodyid')
        .contains('.card-title a', productName)
        .click();

    // Wait for product page to load
    cy.get('.name', { timeout: 10000 }).should('be.visible');

    // Set up alert handler
    cy.on('window:alert', () => true);

    // Click add to cart
    cy.get('a.btn-success').contains('Add to cart').click();

    // Wait for the request to complete
    cy.wait(2000);
});

/**
 * Custom command to verify alert message
 * @param {string} expectedText - Expected text in alert
 * @example cy.verifyAlert('Product added')
 */
Cypress.Commands.add('verifyAlert', (expectedText) => {
    cy.on('window:alert', (text) => {
        expect(text).to.contains(expectedText);
    });
});

/**
 * Custom command to log test step for better reporting
 * @param {string} stepDescription - Description of the test step
 * @example cy.logStep('Adding product to cart')
 */
Cypress.Commands.add('logStep', (stepDescription) => {
    cy.log(`**STEP:** ${stepDescription}`);
    cy.task('log', `[TEST STEP] ${stepDescription}`);
});
