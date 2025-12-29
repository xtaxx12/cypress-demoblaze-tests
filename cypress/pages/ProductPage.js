class ProductPage {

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

    get addToCartButton() {
        return cy.get('a.btn-success').contains('Add to cart');
    }

    get homeLink() {
        return cy.get('#nava');
    }

    waitForPageLoad() {
        this.productName.should('be.visible');
        this.addToCartButton.should('be.visible');
        return this;
    }

    addToCart() {
        cy.on('window:alert', (text) => {
            expect(text).to.contains('Product added');
            return true;
        });

        this.addToCartButton.click();
        cy.wait(1500);
        return this;
    }

    getProductName() {
        return this.productName.invoke('text');
    }

    getProductPrice() {
        return this.productPrice.invoke('text').then((text) => {
            const match = text.match(/\$(\d+)/);
            return match ? parseInt(match[1]) : 0;
        });
    }

    goToHome() {
        this.homeLink.click();
        return this;
    }

    verifyProductDetails() {
        this.productName.should('not.be.empty');
        this.productPrice.should('contain.text', '$');
        return this;
    }
}

export default new ProductPage();
