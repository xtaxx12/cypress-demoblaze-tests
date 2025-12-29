/**
 * E2E Purchase Flow Test Suite
 * 
 * This test suite automates the complete purchase flow on Demoblaze:
 * 1. Add two products to cart
 * 2. View the cart
 * 3. Complete the purchase form
 * 4. Finalize the purchase
 * 
 * @author QA Automation Engineer
 * @version 1.0.0
 */

import HomePage from '../pages/HomePage';
import ProductPage from '../pages/ProductPage';
import CartPage from '../pages/CartPage';

describe('E2E Purchase Flow - Demoblaze', () => {

    // Test data
    const products = {
        product1: 'Samsung galaxy s6',
        product2: 'MacBook air'
    };

    let checkoutData;

    before(() => {
        // Load checkout fixture data
        cy.fixture('checkout').then((data) => {
            checkoutData = data.validUser;
        });
    });

    beforeEach(() => {
        // Clear state before each test
        cy.clearCookies();
        cy.clearLocalStorage();
    });

    /**
     * Main E2E Test: Complete Purchase Flow
     * This test covers the entire happy path of the purchase process
     */
    it('should complete a full purchase with two products', () => {
        cy.log('**STEP 1: Navigate to Home Page**');
        HomePage.visit();

        // Verify home page loaded correctly
        HomePage.productsContainer.should('be.visible');
        HomePage.productCards.should('have.length.at.least', 1);

        cy.log('**STEP 2: Add First Product to Cart**');
        // Click on first product
        HomePage.clickProduct(products.product1);

        // Verify product page loaded
        ProductPage.waitForPageLoad();
        ProductPage.productName.should('contain.text', products.product1);

        // Add to cart
        ProductPage.addToCart();

        cy.log('**STEP 3: Navigate Back to Home Page**');
        ProductPage.goToHome();
        HomePage.waitForPageLoad();

        cy.log('**STEP 4: Navigate to Laptops Category**');
        HomePage.selectCategory('laptops');

        // Verify category filter worked
        HomePage.productsContainer.should('be.visible');

        cy.log('**STEP 5: Add Second Product to Cart**');
        // Click on second product (MacBook air)
        HomePage.clickProduct(products.product2);

        // Verify product page loaded
        ProductPage.waitForPageLoad();
        ProductPage.productName.should('contain.text', products.product2);

        // Add to cart
        ProductPage.addToCart();

        cy.log('**STEP 6: Navigate to Cart**');
        HomePage.goToCart();

        // Wait for cart page to fully load
        CartPage.waitForPageLoad();

        cy.log('**STEP 7: Verify Cart Contents**');
        // Verify both products are in the cart
        CartPage.verifyProductInCart(products.product1);
        CartPage.verifyProductInCart(products.product2);
        CartPage.verifyCartItemCount(2);

        // Verify total price is displayed
        CartPage.totalPrice.should('not.be.empty');

        cy.log('**STEP 8: Initiate Checkout Process**');
        CartPage.clickPlaceOrder();

        // Verify order modal is displayed
        CartPage.orderModal.should('be.visible');
        CartPage.orderModalTitle.should('contain.text', 'Place order');

        cy.log('**STEP 9: Fill Purchase Form**');
        CartPage.fillOrderForm({
            name: checkoutData.name,
            country: checkoutData.country,
            city: checkoutData.city,
            creditCard: checkoutData.creditCard,
            month: checkoutData.month,
            year: checkoutData.year
        });

        cy.log('**STEP 10: Complete Purchase**');
        CartPage.completePurchase();

        cy.log('**STEP 11: Verify Purchase Success**');
        CartPage.verifyPurchaseSuccess();

        // Verify confirmation details
        CartPage.successMessage.should('contain.text', checkoutData.name);
        CartPage.successMessage.should('contain.text', checkoutData.creditCard);

        cy.log('**STEP 12: Close Success Modal**');
        CartPage.closeSuccessModal();

        // Verify redirect to home page
        cy.url().should('include', 'demoblaze.com');

        cy.log('**✅ PURCHASE FLOW COMPLETED SUCCESSFULLY**');
    });

    /**
     * Test: Verify Cart Persistence
     * Ensures products remain in cart after navigation
     */
    it('should maintain cart items after page navigation', () => {
        // Add first product
        HomePage.visit();
        HomePage.clickProduct(products.product1);
        ProductPage.waitForPageLoad();
        ProductPage.addToCart();

        // Navigate away and back
        ProductPage.goToHome();
        HomePage.waitForPageLoad();

        // Go to cart and verify product is still there
        HomePage.goToCart();
        CartPage.waitForPageLoad();
        CartPage.verifyProductInCart(products.product1);
    });

    /**
     * Test: Verify Cart Total Calculation
     * Ensures the total price is correctly calculated
     */
    it('should correctly calculate cart total', () => {
        // Expected prices based on fixture data
        const expectedPrices = {
            'Samsung galaxy s6': 360,
            'MacBook air': 700
        };

        // Add both products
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

        // Go to cart
        HomePage.goToCart();
        CartPage.waitForPageLoad();

        // Verify total
        const expectedTotal = expectedPrices[products.product1] + expectedPrices[products.product2];
        CartPage.getTotalPrice().then((total) => {
            expect(total).to.equal(expectedTotal);
        });
    });

    /**
     * Test: Delete Item from Cart
     * Verifies the delete functionality works correctly
     */
    it('should be able to remove items from cart', () => {
        // Add a product
        HomePage.visit();
        HomePage.clickProduct(products.product1);
        ProductPage.waitForPageLoad();
        ProductPage.addToCart();

        // Go to cart
        HomePage.goToCart();
        CartPage.waitForPageLoad();
        CartPage.verifyProductInCart(products.product1);

        // Delete the product
        CartPage.deleteProduct(products.product1);

        // Wait for deletion and verify
        cy.wait(2000);
        CartPage.cartTable.should('not.contain.text', products.product1);
    });

    /**
     * Test: Product Details Verification
     * Ensures product information is correctly displayed
     */
    it('should display correct product details', () => {
        HomePage.visit();
        HomePage.clickProduct(products.product1);
        ProductPage.waitForPageLoad();

        // Verify product details
        ProductPage.productName.should('contain.text', products.product1);
        ProductPage.productPrice.should('contain.text', '$');
        ProductPage.addToCartButton.should('be.visible');
    });

    /**
     * Test: Category Navigation
     * Verifies all product categories are accessible
     */
    it('should navigate through all product categories', () => {
        HomePage.visit();

        // Test Phones category
        HomePage.selectCategory('phones');
        HomePage.productCards.should('have.length.at.least', 1);

        // Test Laptops category  
        HomePage.selectCategory('laptops');
        HomePage.productCards.should('have.length.at.least', 1);

        // Test Monitors category
        HomePage.selectCategory('monitors');
        HomePage.productCards.should('have.length.at.least', 1);
    });

    /**
     * Test: Form Validation (Negative Test)
     * Demoblaze validates Name and Creditcard fields
     * This test verifies the validation behavior
     */
    it('should show validation error when required fields are missing', () => {
        // Add a product first
        HomePage.visit();
        HomePage.clickProduct(products.product1);
        ProductPage.waitForPageLoad();
        ProductPage.addToCart();

        // Go to cart
        HomePage.goToCart();
        CartPage.waitForPageLoad();

        // Try checkout with only name (missing creditcard)
        CartPage.clickPlaceOrder();
        CartPage.fillOrderForm({
            name: 'Test User'
            // Intentionally leaving creditcard empty
        });

        // Create a stub to capture the alert message
        cy.window().then((win) => {
            cy.stub(win, 'alert').as('alertStub');
        });

        CartPage.completePurchase();

        // Verify the validation alert was shown with correct message
        cy.get('@alertStub').should('have.been.calledWith', 'Please fill out Name and Creditcard.');

        // Modal should still be open (purchase not completed)
        CartPage.orderModal.should('be.visible');
    });

    /**
     * Test: Successful purchase with all required fields
     * Verifies that providing Name and Creditcard allows checkout
     */
    it('should complete purchase when Name and Creditcard are provided', () => {
        // Add a product
        HomePage.visit();
        HomePage.clickProduct(products.product1);
        ProductPage.waitForPageLoad();
        ProductPage.addToCart();

        // Go to cart
        HomePage.goToCart();
        CartPage.waitForPageLoad();

        // Checkout with required fields only
        CartPage.clickPlaceOrder();
        CartPage.fillOrderForm({
            name: 'Test User',
            creditCard: '4111111111111111'
            // Other fields optional
        });
        CartPage.completePurchase();

        // Should succeed with just Name and Creditcard
        CartPage.verifyPurchaseSuccess();
        CartPage.closeSuccessModal();
    });
});

/**
 * Test Suite: Edge Cases and Error Scenarios
 */
describe('E2E Purchase Flow - Edge Cases', () => {

    beforeEach(() => {
        cy.clearCookies();
        cy.clearLocalStorage();
    });

    /**
     * Test: Empty Cart Checkout Attempt
     */
    it('should handle empty cart checkout gracefully', () => {
        CartPage.visit();

        // Place Order button should still be visible
        // but clicking it with empty cart should be handled
        CartPage.placeOrderButton.should('be.visible');
    });

    /**
     * Test: Multiple Same Product
     * Verifies behavior when adding same product multiple times
     */
    it('should allow adding the same product multiple times', () => {
        HomePage.visit();

        // Add same product twice
        HomePage.clickProduct('Samsung galaxy s6');
        ProductPage.waitForPageLoad();
        ProductPage.addToCart();

        ProductPage.goToHome();
        HomePage.waitForPageLoad();

        HomePage.clickProduct('Samsung galaxy s6');
        ProductPage.waitForPageLoad();
        ProductPage.addToCart();

        // Go to cart and verify
        HomePage.goToCart();
        CartPage.waitForPageLoad();

        // Should have 2 items (same product added twice)
        CartPage.cartItems.should('have.length', 2);
    });
});
