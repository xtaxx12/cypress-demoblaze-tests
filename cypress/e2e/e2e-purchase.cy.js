import HomePage from '../pages/HomePage';
import ProductPage from '../pages/ProductPage';
import CartPage from '../pages/CartPage';

describe('E2E Purchase Flow - Demoblaze', () => {

    const products = {
        product1: 'Samsung galaxy s6',
        product2: 'MacBook air'
    };

    let checkoutData;

    before(() => {
        cy.fixture('checkout').then((data) => {
            checkoutData = data.validUser;
        });
    });

    beforeEach(() => {
        cy.clearCookies();
        cy.clearLocalStorage();
    });

    it('should complete a full purchase with two products', () => {
        HomePage.visit();
        HomePage.productsContainer.should('be.visible');
        HomePage.productCards.should('have.length.at.least', 1);

        HomePage.clickProduct(products.product1);
        ProductPage.waitForPageLoad();
        ProductPage.productName.should('contain.text', products.product1);
        ProductPage.addToCart();

        ProductPage.goToHome();
        HomePage.waitForPageLoad();

        HomePage.selectCategory('laptops');
        HomePage.productsContainer.should('be.visible');

        HomePage.clickProduct(products.product2);
        ProductPage.waitForPageLoad();
        ProductPage.productName.should('contain.text', products.product2);
        ProductPage.addToCart();

        HomePage.goToCart();
        CartPage.waitForPageLoad();

        CartPage.verifyProductInCart(products.product1);
        CartPage.verifyProductInCart(products.product2);
        CartPage.verifyCartItemCount(2);
        CartPage.totalPrice.should('not.be.empty');

        CartPage.clickPlaceOrder();
        CartPage.orderModal.should('be.visible');
        CartPage.orderModalTitle.should('contain.text', 'Place order');

        CartPage.fillOrderForm({
            name: checkoutData.name,
            country: checkoutData.country,
            city: checkoutData.city,
            creditCard: checkoutData.creditCard,
            month: checkoutData.month,
            year: checkoutData.year
        });

        CartPage.completePurchase();
        CartPage.verifyPurchaseSuccess();
        CartPage.successMessage.should('contain.text', checkoutData.name);
        CartPage.successMessage.should('contain.text', checkoutData.creditCard);
        CartPage.closeSuccessModal();
        cy.url().should('include', 'demoblaze.com');
    });

    it('should maintain cart items after page navigation', () => {
        HomePage.visit();
        HomePage.clickProduct(products.product1);
        ProductPage.waitForPageLoad();
        ProductPage.addToCart();

        ProductPage.goToHome();
        HomePage.waitForPageLoad();

        HomePage.goToCart();
        CartPage.waitForPageLoad();
        CartPage.verifyProductInCart(products.product1);
    });

    it('should correctly calculate cart total', () => {
        const expectedPrices = {
            'Samsung galaxy s6': 360,
            'MacBook air': 700
        };

        HomePage.visit();
        HomePage.clickProduct(products.product1);
        ProductPage.waitForPageLoad();
        ProductPage.addToCart();

        ProductPage.goToHome();
        HomePage.waitForPageLoad();
        HomePage.selectCategory('laptops');
        HomePage.clickProduct(products.product2);
        ProductPage.waitForPageLoad();
        ProductPage.addToCart();

        HomePage.goToCart();
        CartPage.waitForPageLoad();

        const expectedTotal = expectedPrices[products.product1] + expectedPrices[products.product2];
        CartPage.getTotalPrice().then((total) => {
            expect(total).to.equal(expectedTotal);
        });
    });

    it('should be able to remove items from cart', () => {
        HomePage.visit();
        HomePage.clickProduct(products.product1);
        ProductPage.waitForPageLoad();
        ProductPage.addToCart();

        HomePage.goToCart();
        CartPage.waitForPageLoad();
        CartPage.verifyProductInCart(products.product1);

        CartPage.deleteProduct(products.product1);
        cy.wait(2000);
        CartPage.cartTable.should('not.contain.text', products.product1);
    });

    it('should display correct product details', () => {
        HomePage.visit();
        HomePage.clickProduct(products.product1);
        ProductPage.waitForPageLoad();

        ProductPage.productName.should('contain.text', products.product1);
        ProductPage.productPrice.should('contain.text', '$');
        ProductPage.addToCartButton.should('be.visible');
    });

    it('should navigate through all product categories', () => {
        HomePage.visit();

        HomePage.selectCategory('phones');
        HomePage.productCards.should('have.length.at.least', 1);

        HomePage.selectCategory('laptops');
        HomePage.productCards.should('have.length.at.least', 1);

        HomePage.selectCategory('monitors');
        HomePage.productCards.should('have.length.at.least', 1);
    });

    it('should show validation error when required fields are missing', () => {
        HomePage.visit();
        HomePage.clickProduct(products.product1);
        ProductPage.waitForPageLoad();
        ProductPage.addToCart();

        HomePage.goToCart();
        CartPage.waitForPageLoad();

        CartPage.clickPlaceOrder();
        CartPage.fillOrderForm({
            name: 'Test User'
        });

        cy.window().then((win) => {
            cy.stub(win, 'alert').as('alertStub');
        });

        CartPage.completePurchase();
        cy.get('@alertStub').should('have.been.calledWith', 'Please fill out Name and Creditcard.');
        CartPage.orderModal.should('be.visible');
    });

    it('should complete purchase when Name and Creditcard are provided', () => {
        HomePage.visit();
        HomePage.clickProduct(products.product1);
        ProductPage.waitForPageLoad();
        ProductPage.addToCart();

        HomePage.goToCart();
        CartPage.waitForPageLoad();

        CartPage.clickPlaceOrder();
        CartPage.fillOrderForm({
            name: 'Test User',
            creditCard: '4111111111111111'
        });
        CartPage.completePurchase();

        CartPage.verifyPurchaseSuccess();
        CartPage.closeSuccessModal();
    });
});

describe('E2E Purchase Flow - Edge Cases', () => {

    beforeEach(() => {
        cy.clearCookies();
        cy.clearLocalStorage();
    });

    it('should handle empty cart checkout gracefully', () => {
        CartPage.visit();
        CartPage.placeOrderButton.should('be.visible');
    });

    it('should allow adding the same product multiple times', () => {
        HomePage.visit();

        HomePage.clickProduct('Samsung galaxy s6');
        ProductPage.waitForPageLoad();
        ProductPage.addToCart();

        ProductPage.goToHome();
        HomePage.waitForPageLoad();

        HomePage.clickProduct('Samsung galaxy s6');
        ProductPage.waitForPageLoad();
        ProductPage.addToCart();

        HomePage.goToCart();
        CartPage.waitForPageLoad();

        CartPage.cartItems.should('have.length', 2);
    });
});
