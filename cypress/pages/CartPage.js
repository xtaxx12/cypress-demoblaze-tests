class CartPage {

    get cartTable() {
        return cy.get('#tbodyid');
    }

    get cartItems() {
        return cy.get('#tbodyid tr');
    }

    get emptyCart() {
        return cy.get('#tbodyid:empty');
    }

    get totalPrice() {
        return cy.get('#totalp');
    }

    get placeOrderButton() {
        return cy.get('button[data-target="#orderModal"]');
    }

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

    visit() {
        cy.visit('/cart.html');
        this.waitForPageLoad();
        return this;
    }

    waitForPageLoad() {
        cy.get('.table', { timeout: 10000 }).should('be.visible');
        cy.wait(2000);
        return this;
    }

    verifyCartItemCount(expectedCount) {
        this.cartItems.should('have.length', expectedCount);
        return this;
    }

    verifyProductInCart(productName) {
        this.cartTable.should('contain.text', productName);
        return this;
    }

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

    deleteProduct(productName) {
        cy.get('#tbodyid tr').contains('td', productName)
            .parent('tr')
            .find('a')
            .contains('Delete')
            .click();
        cy.wait(1000);
        return this;
    }

    getTotalPrice() {
        return this.totalPrice.invoke('text').then((text) => {
            return parseInt(text) || 0;
        });
    }

    clickPlaceOrder() {
        this.placeOrderButton.click();
        this.orderModal.should('be.visible');
        return this;
    }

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

    completePurchase() {
        this.purchaseButton.click();
        return this;
    }

    verifyPurchaseSuccess(expectedName = null) {
        this.successModal.should('be.visible');
        this.successTitle.should('contain.text', 'Thank you for your purchase!');

        if (expectedName) {
            this.successMessage.should('contain.text', expectedName);
        }

        return this;
    }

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

    closeSuccessModal() {
        this.successOkButton.click();
        return this;
    }

    checkout(orderData) {
        this.clickPlaceOrder();
        this.fillOrderForm(orderData);
        this.completePurchase();
        return this;
    }
}

export default new CartPage();
