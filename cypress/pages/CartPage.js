/**
 * CartPage Page Object
 * Encapsulates all interactions with the shopping cart page
 * 
 * @class CartPage
 */
class CartPage {
    // ============================================
    // SELECTORS
    // ============================================

    /**
     * Cart table elements
     */
    get cartTable() {
        return cy.get('#tbodyid');
    }

    get cartItems() {
        return cy.get('#tbodyid tr');
    }

    get emptyCart() {
        return cy.get('#tbodyid:empty');
    }

    /**
     * Cart summary
     */
    get totalPrice() {
        return cy.get('#totalp');
    }

    /**
     * Action buttons
     */
    get placeOrderButton() {
        return cy.get('button[data-target="#orderModal"]');
    }

    /**
     * Order Modal elements
     */
    get orderModal() {
        return cy.get('#orderModal');
    }

    get orderModalTitle() {
        return cy.get('#orderModalLabel');
    }

    get nameInput() {
        return cy.get('#name');
    }

    get countryInput() {
        return cy.get('#country');
    }

    get cityInput() {
        return cy.get('#city');
    }

    get creditCardInput() {
        return cy.get('#card');
    }

    get monthInput() {
        return cy.get('#month');
    }

    get yearInput() {
        return cy.get('#year');
    }

    get purchaseButton() {
        return cy.get('#orderModal .btn-primary');
    }

    get closeModalButton() {
        return cy.get('#orderModal .btn-secondary');
    }

    /**
     * Success modal elements
     */
    get successModal() {
        return cy.get('.sweet-alert');
    }

    get successTitle() {
        return cy.get('.sweet-alert h2');
    }

    get successMessage() {
        return cy.get('.sweet-alert p.lead');
    }

    get successOkButton() {
        return cy.get('.sweet-alert .confirm');
    }

    // ============================================
    // ACTIONS
    // ============================================

    /**
     * Navigate to cart page
     */
    visit() {
        cy.visit('/cart.html');
        this.waitForPageLoad();
        return this;
    }

    /**
     * Wait for cart page to be fully loaded
     */
    waitForPageLoad() {
        cy.get('.table', { timeout: 10000 }).should('be.visible');
        // Allow time for cart items to load via API
        cy.wait(2000);
        return this;
    }

    /**
     * Verify cart contains expected number of items
     * @param {number} expectedCount - Expected number of items
     */
    verifyCartItemCount(expectedCount) {
        this.cartItems.should('have.length', expectedCount);
        return this;
    }

    /**
     * Verify a specific product is in the cart
     * @param {string} productName - Name of the product to verify
     */
    verifyProductInCart(productName) {
        this.cartTable.should('contain.text', productName);
        return this;
    }

    /**
     * Get cart items as array of objects with name and price
     * @returns {Cypress.Chainable<Array>}
     */
    getCartItemsData() {
        return this.cartItems.then(($rows) => {
            const items = [];
            $rows.each((index, row) => {
                const cells = row.querySelectorAll('td');
                if (cells.length >= 3) {
                    items.push({
                        image: cells[0].querySelector('img')?.src || '',
                        name: cells[1].textContent.trim(),
                        price: parseInt(cells[2].textContent.trim()) || 0
                    });
                }
            });
            return items;
        });
    }

    /**
     * Delete a product from cart by name
     * @param {string} productName - Name of the product to delete
     */
    deleteProduct(productName) {
        cy.get('#tbodyid tr').contains('td', productName)
            .parent('tr')
            .find('a')
            .contains('Delete')
            .click();
        cy.wait(1000); // Wait for deletion to process
        return this;
    }

    /**
     * Get total price from cart
     * @returns {Cypress.Chainable<number>}
     */
    getTotalPrice() {
        return this.totalPrice.invoke('text').then((text) => {
            return parseInt(text) || 0;
        });
    }

    /**
     * Click Place Order button to open order form
     */
    clickPlaceOrder() {
        this.placeOrderButton.click();
        this.orderModal.should('be.visible');
        return this;
    }

    /**
     * Fill the order form with provided data
     * @param {Object} orderData - Order form data
     * @param {string} orderData.name - Customer name
     * @param {string} orderData.country - Country
     * @param {string} orderData.city - City
     * @param {string} orderData.creditCard - Credit card number
     * @param {string} orderData.month - Expiry month
     * @param {string} orderData.year - Expiry year
     */
    fillOrderForm(orderData) {
        const { name, country, city, creditCard, month, year } = orderData;

        if (name) this.nameInput.clear().type(name);
        if (country) this.countryInput.clear().type(country);
        if (city) this.cityInput.clear().type(city);
        if (creditCard) this.creditCardInput.clear().type(creditCard);
        if (month) this.monthInput.clear().type(month);
        if (year) this.yearInput.clear().type(year);

        return this;
    }

    /**
     * Complete the purchase by clicking Purchase button
     */
    completePurchase() {
        this.purchaseButton.click();
        return this;
    }

    /**
     * Verify purchase was successful
     * @param {string} expectedName - Expected name in confirmation
     */
    verifyPurchaseSuccess(expectedName = null) {
        this.successModal.should('be.visible');
        this.successTitle.should('contain.text', 'Thank you for your purchase!');

        if (expectedName) {
            this.successMessage.should('contain.text', expectedName);
        }

        return this;
    }

    /**
     * Get purchase confirmation details
     * @returns {Cypress.Chainable<Object>}
     */
    getPurchaseConfirmation() {
        return this.successMessage.invoke('text').then((text) => {
            const lines = text.split('\n').filter(line => line.trim());
            const details = {};

            lines.forEach(line => {
                const [key, value] = line.split(':').map(s => s.trim());
                if (key && value) {
                    details[key.toLowerCase().replace(' ', '_')] = value;
                }
            });

            return details;
        });
    }

    /**
     * Close the success modal
     */
    closeSuccessModal() {
        this.successOkButton.click();
        return this;
    }

    /**
     * Complete full checkout process
     * @param {Object} orderData - Order form data
     */
    checkout(orderData) {
        this.clickPlaceOrder();
        this.fillOrderForm(orderData);
        this.completePurchase();
        return this;
    }
}

export default new CartPage();
