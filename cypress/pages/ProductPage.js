/**
 * ProductPage Page Object
 * Encapsulates all interactions with the product detail page
 * 
 * @class ProductPage
 */
class ProductPage {
    // ============================================
    // SELECTORS
    // ============================================

    /**
     * Product information elements
     */
    get productName() {
        return cy.get('.name');
    }

    get productPrice() {
        return cy.get('.price-container');
    }

    get productDescription() {
        return cy.get('#more-information p');
    }

    get productImage() {
        return cy.get('.product-image img, #imgp img, .item img');
    }

    /**
     * Action buttons
     */
    get addToCartButton() {
        return cy.get('a.btn-success').contains('Add to cart');
    }

    /**
     * Navigation
     */
    get homeLink() {
        return cy.get('#nava');
    }

    // ============================================
    // ACTIONS
    // ============================================

    /**
     * Wait for product page to be fully loaded
     */
    waitForPageLoad() {
        this.productName.should('be.visible');
        this.addToCartButton.should('be.visible');
        return this;
    }

    /**
     * Add current product to cart
     * Handles the browser alert confirmation
     */
    addToCart() {
        // Set up listener for the alert before clicking
        cy.on('window:alert', (text) => {
            expect(text).to.contains('Product added');
            return true;
        });

        this.addToCartButton.click();

        // Wait for the API call to complete
        cy.wait(1500);
        return this;
    }

    /**
     * Get product name text
     * @returns {Cypress.Chainable}
     */
    getProductName() {
        return this.productName.invoke('text');
    }

    /**
     * Get product price value
     * @returns {Cypress.Chainable}
     */
    getProductPrice() {
        return this.productPrice.invoke('text').then((text) => {
            // Extract numeric value from price string (e.g., "$790 *includes tax")
            const match = text.match(/\$(\d+)/);
            return match ? parseInt(match[1]) : 0;
        });
    }

    /**
     * Navigate back to home page
     */
    goToHome() {
        this.homeLink.click();
        return this;
    }

    /**
     * Verify product details are displayed
     */
    verifyProductDetails() {
        this.productName.should('not.be.empty');
        this.productPrice.should('contain.text', '$');
        return this;
    }
}

export default new ProductPage();
