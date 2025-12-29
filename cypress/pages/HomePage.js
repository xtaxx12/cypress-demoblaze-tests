/**
 * HomePage Page Object
 * Encapsulates all interactions with the Demoblaze home page
 * 
 * @class HomePage
 */
class HomePage {
    // ============================================
    // SELECTORS
    // ============================================

    /**
     * Navigation and header elements
     */
    get navBrand() {
        return cy.get('#nava');
    }

    get loginLink() {
        return cy.get('#login2');
    }

    get signupLink() {
        return cy.get('#signin2');
    }

    get cartLink() {
        return cy.get('#cartur');
    }

    get logoutLink() {
        return cy.get('#logout2');
    }

    get welcomeUser() {
        return cy.get('#nameofuser');
    }

    /**
     * Category elements
     */
    get categoriesContainer() {
        return cy.get('.list-group');
    }

    get phonesCategory() {
        return cy.get('a[onclick="byCat(\'phone\')"]');
    }

    get laptopsCategory() {
        return cy.get('a[onclick="byCat(\'notebook\')"]');
    }

    get monitorsCategory() {
        return cy.get('a[onclick="byCat(\'monitor\')"]');
    }

    /**
     * Products grid
     */
    get productsContainer() {
        return cy.get('#tbodyid');
    }

    get productCards() {
        return cy.get('#tbodyid .card');
    }

    /**
     * Modal elements
     */
    get loginModal() {
        return cy.get('#logInModal');
    }

    get loginUsernameInput() {
        return cy.get('#loginusername');
    }

    get loginPasswordInput() {
        return cy.get('#loginpassword');
    }

    get loginButton() {
        return cy.get('#logInModal .btn-primary');
    }

    get signupModal() {
        return cy.get('#signInModal');
    }

    get signupUsernameInput() {
        return cy.get('#sign-username');
    }

    get signupPasswordInput() {
        return cy.get('#sign-password');
    }

    get signupButton() {
        return cy.get('#signInModal .btn-primary');
    }

    // ============================================
    // ACTIONS
    // ============================================

    /**
     * Navigate to the home page
     */
    visit() {
        cy.visit('/');
        this.waitForPageLoad();
        return this;
    }

    /**
     * Wait for page elements to be fully loaded
     */
    waitForPageLoad() {
        cy.get('#tbodyid', { timeout: 15000 }).should('be.visible');
        // Wait for products to load
        cy.get('#tbodyid .card', { timeout: 15000 }).should('have.length.at.least', 1);
        return this;
    }

    /**
     * Navigate to cart page
     */
    goToCart() {
        this.cartLink.click();
        return this;
    }

    /**
     * Select a category
     * @param {string} category - 'phones', 'laptops', or 'monitors'
     */
    selectCategory(category) {
        const categoryMap = {
            phones: this.phonesCategory,
            laptops: this.laptopsCategory,
            monitors: this.monitorsCategory
        };

        categoryMap[category].click();
        // Wait for products to refresh
        cy.wait(1000); // API call wait
        this.waitForPageLoad();
        return this;
    }

    /**
     * Click on a product by its name
     * @param {string} productName - The name of the product to click
     */
    clickProduct(productName) {
        cy.get('#tbodyid')
            .contains('.card-title a', productName)
            .should('be.visible')
            .click();
        return this;
    }

    /**
     * Click on a product by its index (0-based)
     * @param {number} index - The index of the product to click
     */
    clickProductByIndex(index) {
        cy.get('#tbodyid .card-title a')
            .eq(index)
            .click();
        return this;
    }

    /**
     * Get all product names currently displayed
     * @returns {Cypress.Chainable} - Chainable containing product names
     */
    getProductNames() {
        return cy.get('#tbodyid .card-title a');
    }

    /**
     * Login with credentials
     * @param {string} username 
     * @param {string} password 
     */
    login(username, password) {
        this.loginLink.click();
        this.loginModal.should('be.visible');
        this.loginUsernameInput.clear().type(username);
        this.loginPasswordInput.clear().type(password);
        this.loginButton.click();
        return this;
    }

    /**
     * Signup with credentials
     * @param {string} username 
     * @param {string} password 
     */
    signup(username, password) {
        this.signupLink.click();
        this.signupModal.should('be.visible');
        this.signupUsernameInput.clear().type(username);
        this.signupPasswordInput.clear().type(password);
        this.signupButton.click();
        return this;
    }

    /**
     * Verify user is logged in
     * @param {string} username - Expected username to be displayed
     */
    verifyLoggedIn(username) {
        this.welcomeUser.should('contain.text', username);
        return this;
    }

    /**
     * Logout current user
     */
    logout() {
        this.logoutLink.click();
        return this;
    }
}

export default new HomePage();
