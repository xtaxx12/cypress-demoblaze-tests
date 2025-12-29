/**
 * API Authentication Test Suite
 * 
 * This test suite automates API testing for Demoblaze authentication endpoints:
 * - POST /signup - User registration
 * - POST /login - User authentication
 * 
 * Scenarios covered:
 * 1. Signup: Create new user (with random username for re-execution)
 * 2. Signup: Validate error when creating existing user
 * 3. Login: Successful login with valid credentials
 * 4. Login: Failed login with invalid credentials
 * 
 * @author QA Automation Engineer
 * @version 1.0.0
 */

import { faker } from '@faker-js/faker';

describe('API Authentication Tests - Demoblaze', () => {

    const API_URL = Cypress.env('apiUrl');

    // Store generated user for use across tests
    let generatedUser = {
        username: '',
        password: ''
    };

    /**
     * Utility function to generate unique username
     * Combines timestamp and random string to ensure uniqueness
     */
    const generateUniqueUsername = () => {
        const timestamp = Date.now();
        const randomSuffix = faker.string.alphanumeric(6);
        return `testuser_${timestamp}_${randomSuffix}`;
    };

    /**
     * Utility function to generate secure password
     */
    const generatePassword = () => {
        return faker.internet.password({
            length: 12,
            memorable: false,
            pattern: /[A-Za-z0-9!@#$%]/
        });
    };

    before(() => {
        // Generate user credentials before all tests
        generatedUser.username = generateUniqueUsername();
        generatedUser.password = generatePassword();

        cy.log(`Generated test user: ${generatedUser.username}`);
    });

    /**
     * ============================================
     * SIGNUP ENDPOINT TESTS
     * POST https://api.demoblaze.com/signup
     * ============================================
     */
    describe('POST /signup - User Registration', () => {

        /**
         * Test Case: Successful User Registration
         * Expected: 200 OK with empty body on success
         */
        it('should successfully create a new user with random credentials', () => {
            cy.log(`**Creating user: ${generatedUser.username}**`);

            cy.request({
                method: 'POST',
                url: `${API_URL}/signup`,
                body: {
                    username: generatedUser.username,
                    password: generatedUser.password
                },
                failOnStatusCode: false
            }).then((response) => {
                // Log response for debugging
                cy.log(`Response Status: ${response.status}`);
                cy.log(`Response Body: ${JSON.stringify(response.body)}`);

                // Assertions
                expect(response.status).to.eq(200);

                // Demoblaze returns empty string on successful signup
                // or no errorMessage property
                if (typeof response.body === 'string') {
                    expect(response.body).to.eq('');
                } else if (typeof response.body === 'object') {
                    expect(response.body).to.not.have.property('errorMessage');
                }

                // Verify response headers
                expect(response.headers).to.have.property('content-type');
            });
        });

        /**
         * Test Case: Duplicate User Registration
         * Expected: 200 with error message "This user already exist."
         */
        it('should return error when creating an existing user', () => {
            // First, ensure the user exists by trying to create them
            // (using the same user from previous test)

            cy.log(`**Attempting duplicate registration: ${generatedUser.username}**`);

            cy.request({
                method: 'POST',
                url: `${API_URL}/signup`,
                body: {
                    username: generatedUser.username,
                    password: generatedUser.password
                },
                failOnStatusCode: false
            }).then((response) => {
                cy.log(`Response Status: ${response.status}`);
                cy.log(`Response Body: ${JSON.stringify(response.body)}`);

                // Assertions
                expect(response.status).to.eq(200);

                // Verify error message for duplicate user
                if (typeof response.body === 'object') {
                    expect(response.body).to.have.property('errorMessage');
                    expect(response.body.errorMessage).to.eq('This user already exist.');
                } else if (typeof response.body === 'string') {
                    expect(response.body).to.include('already exist');
                }
            });
        });

        /**
         * Test Case: Registration with Empty Username
         * Validates API behavior with invalid input
         */
        it('should handle registration with empty username', () => {
            cy.request({
                method: 'POST',
                url: `${API_URL}/signup`,
                body: {
                    username: '',
                    password: 'TestPassword123'
                },
                failOnStatusCode: false
            }).then((response) => {
                cy.log(`Response Status: ${response.status}`);
                cy.log(`Response Body: ${JSON.stringify(response.body)}`);

                // Document API behavior (may vary)
                expect(response.status).to.be.oneOf([200, 400, 500]);
            });
        });

        /**
         * Test Case: Registration with Empty Password
         * Validates API behavior with invalid input
         */
        it('should handle registration with empty password', () => {
            const uniqueUser = generateUniqueUsername();

            cy.request({
                method: 'POST',
                url: `${API_URL}/signup`,
                body: {
                    username: uniqueUser,
                    password: ''
                },
                failOnStatusCode: false
            }).then((response) => {
                cy.log(`Response Status: ${response.status}`);
                cy.log(`Response Body: ${JSON.stringify(response.body)}`);

                // Document API behavior
                expect(response.status).to.be.oneOf([200, 400, 500]);
            });
        });

        /**
         * Test Case: Registration with Special Characters in Username
         * Tests boundary conditions
         */
        it('should handle username with special characters', () => {
            const specialUsername = `test_user_${Date.now()}!@#`;

            cy.request({
                method: 'POST',
                url: `${API_URL}/signup`,
                body: {
                    username: specialUsername,
                    password: 'TestPassword123'
                },
                failOnStatusCode: false
            }).then((response) => {
                cy.log(`Response Status: ${response.status}`);
                cy.log(`Response Body: ${JSON.stringify(response.body)}`);

                // API accepts or rejects - document behavior
                expect(response.status).to.be.oneOf([200, 400, 500]);
            });
        });
    });

    /**
     * ============================================
     * LOGIN ENDPOINT TESTS
     * POST https://api.demoblaze.com/login
     * ============================================
     */
    describe('POST /login - User Authentication', () => {

        /**
         * Test Case: Successful Login with Valid Credentials
         * Expected: 200 OK with Auth_token in response
         */
        it('should successfully login with valid credentials', () => {
            cy.log(`**Logging in as: ${generatedUser.username}**`);

            cy.request({
                method: 'POST',
                url: `${API_URL}/login`,
                body: {
                    username: generatedUser.username,
                    password: generatedUser.password
                },
                failOnStatusCode: false
            }).then((response) => {
                cy.log(`Response Status: ${response.status}`);
                cy.log(`Response Body: ${JSON.stringify(response.body)}`);

                // Assertions
                expect(response.status).to.eq(200);

                // Verify auth token is returned
                if (typeof response.body === 'string') {
                    expect(response.body).to.include('Auth_token:');
                } else if (typeof response.body === 'object') {
                    expect(response.body).to.have.property('Auth_token');
                }

                // Verify response time is reasonable
                expect(response.duration).to.be.lessThan(5000);
            });
        });

        /**
         * Test Case: Login with Non-Existent User
         * Expected: Error response indicating user doesn't exist
         */
        it('should return error for non-existent user', () => {
            const nonExistentUser = `nonexistent_${Date.now()}_${faker.string.alphanumeric(8)}`;

            cy.log(`**Attempting login with non-existent user: ${nonExistentUser}**`);

            cy.request({
                method: 'POST',
                url: `${API_URL}/login`,
                body: {
                    username: nonExistentUser,
                    password: 'RandomPassword123'
                },
                failOnStatusCode: false
            }).then((response) => {
                cy.log(`Response Status: ${response.status}`);
                cy.log(`Response Body: ${JSON.stringify(response.body)}`);

                // Assertions
                expect(response.status).to.eq(200);

                // Verify error message
                if (typeof response.body === 'object') {
                    expect(response.body).to.have.property('errorMessage');
                    expect(response.body.errorMessage).to.eq('User does not exist.');
                } else if (typeof response.body === 'string') {
                    expect(response.body).to.include('does not exist');
                }
            });
        });

        /**
         * Test Case: Login with Wrong Password
         * Expected: Error response indicating wrong password
         */
        it('should return error for wrong password', () => {
            cy.log(`**Attempting login with wrong password for: ${generatedUser.username}**`);

            cy.request({
                method: 'POST',
                url: `${API_URL}/login`,
                body: {
                    username: generatedUser.username,
                    password: 'WrongPassword123!'
                },
                failOnStatusCode: false
            }).then((response) => {
                cy.log(`Response Status: ${response.status}`);
                cy.log(`Response Body: ${JSON.stringify(response.body)}`);

                // Assertions
                expect(response.status).to.eq(200);

                // Verify error message for wrong password
                if (typeof response.body === 'object') {
                    expect(response.body).to.have.property('errorMessage');
                    expect(response.body.errorMessage).to.eq('Wrong password.');
                } else if (typeof response.body === 'string') {
                    expect(response.body).to.include('Wrong password');
                }
            });
        });

        /**
         * Test Case: Login with Empty Credentials
         * Tests API behavior with missing required fields
         */
        it('should handle login with empty credentials', () => {
            cy.request({
                method: 'POST',
                url: `${API_URL}/login`,
                body: {
                    username: '',
                    password: ''
                },
                failOnStatusCode: false
            }).then((response) => {
                cy.log(`Response Status: ${response.status}`);
                cy.log(`Response Body: ${JSON.stringify(response.body)}`);

                // Should return some form of error
                expect(response.status).to.be.oneOf([200, 400, 401, 500]);
            });
        });

        /**
         * Test Case: Login Request Structure Validation
         * Verifies the API responds correctly to well-formed requests
         */
        it('should accept correct request structure', () => {
            cy.request({
                method: 'POST',
                url: `${API_URL}/login`,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: {
                    username: generatedUser.username,
                    password: generatedUser.password
                },
                failOnStatusCode: false
            }).then((response) => {
                // Verify response structure
                expect(response).to.have.property('status');
                expect(response).to.have.property('body');
                expect(response).to.have.property('headers');
                expect(response).to.have.property('duration');

                // Successful login
                expect(response.status).to.eq(200);
            });
        });
    });

    /**
     * ============================================
     * API SECURITY TESTS
     * ============================================
     */
    describe('API Security Validations', () => {

        /**
         * Test Case: SQL Injection Attempt
         * Tests API resilience against basic SQL injection
         */
        it('should handle SQL injection attempts safely', () => {
            const maliciousUsername = "admin' OR '1'='1";

            cy.request({
                method: 'POST',
                url: `${API_URL}/login`,
                body: {
                    username: maliciousUsername,
                    password: "password' OR '1'='1"
                },
                failOnStatusCode: false
            }).then((response) => {
                cy.log(`Response Status: ${response.status}`);
                cy.log(`Response Body: ${JSON.stringify(response.body)}`);

                // Should not return successful auth
                if (typeof response.body === 'string') {
                    expect(response.body).to.not.include('Auth_token:');
                } else if (typeof response.body === 'object') {
                    expect(response.body).to.not.have.property('Auth_token');
                }
            });
        });

        /**
         * Test Case: XSS Attempt in Username
         * Tests API handling of potentially malicious input
         */
        it('should handle XSS attempts in username', () => {
            const xssUsername = '<script>alert("XSS")</script>';

            cy.request({
                method: 'POST',
                url: `${API_URL}/signup`,
                body: {
                    username: xssUsername,
                    password: 'TestPassword123'
                },
                failOnStatusCode: false
            }).then((response) => {
                cy.log(`Response Status: ${response.status}`);

                // Document API behavior - should sanitize or reject
                expect(response.status).to.be.oneOf([200, 400, 500]);
            });
        });

        /**
         * Test Case: Very Long Username
         * Tests API handling of boundary conditions
         */
        it('should handle very long username', () => {
            const longUsername = 'a'.repeat(1000);

            cy.request({
                method: 'POST',
                url: `${API_URL}/signup`,
                body: {
                    username: longUsername,
                    password: 'TestPassword123'
                },
                failOnStatusCode: false
            }).then((response) => {
                cy.log(`Response Status: ${response.status}`);

                // API should handle gracefully
                expect(response.status).to.be.oneOf([200, 400, 413, 500]);
            });
        });
    });

    /**
     * ============================================
     * API PERFORMANCE TESTS
     * ============================================
     */
    describe('API Performance Tests', () => {

        /**
         * Test Case: Signup Response Time
         */
        it('should respond to signup within acceptable time', () => {
            const uniqueUser = generateUniqueUsername();

            cy.request({
                method: 'POST',
                url: `${API_URL}/signup`,
                body: {
                    username: uniqueUser,
                    password: 'TestPassword123'
                },
                failOnStatusCode: false
            }).then((response) => {
                cy.log(`Signup Response Time: ${response.duration}ms`);

                // Response should be under 5 seconds
                expect(response.duration).to.be.lessThan(5000);
            });
        });

        /**
         * Test Case: Login Response Time
         */
        it('should respond to login within acceptable time', () => {
            cy.request({
                method: 'POST',
                url: `${API_URL}/login`,
                body: {
                    username: generatedUser.username,
                    password: generatedUser.password
                },
                failOnStatusCode: false
            }).then((response) => {
                cy.log(`Login Response Time: ${response.duration}ms`);

                // Response should be under 3 seconds
                expect(response.duration).to.be.lessThan(3000);
            });
        });
    });
});

/**
 * ============================================
 * INTEGRATION TEST: Full Registration & Login Flow
 * ============================================
 */
describe('API Integration: Complete Auth Flow', () => {

    const API_URL = Cypress.env('apiUrl');
    let testUser;

    before(() => {
        // Generate fresh user for integration test
        testUser = {
            username: `integration_${Date.now()}_${faker.string.alphanumeric(6)}`,
            password: faker.internet.password({ length: 12 })
        };
    });

    it('should complete full registration and login flow', () => {
        cy.log('**STEP 1: Register new user**');

        // Step 1: Signup
        cy.request({
            method: 'POST',
            url: `${API_URL}/signup`,
            body: {
                username: testUser.username,
                password: testUser.password
            },
            failOnStatusCode: false
        }).then((signupResponse) => {
            expect(signupResponse.status).to.eq(200);
            cy.log('User registered successfully');
        });

        cy.log('**STEP 2: Login with new user**');

        // Step 2: Login with new user
        cy.request({
            method: 'POST',
            url: `${API_URL}/login`,
            body: {
                username: testUser.username,
                password: testUser.password
            },
            failOnStatusCode: false
        }).then((loginResponse) => {
            expect(loginResponse.status).to.eq(200);

            // Verify we got an auth token
            if (typeof loginResponse.body === 'string') {
                expect(loginResponse.body).to.include('Auth_token:');
            }

            cy.log('Login successful - Auth token received');
        });

        cy.log('**STEP 3: Verify duplicate registration fails**');

        // Step 3: Try to register same user again
        cy.request({
            method: 'POST',
            url: `${API_URL}/signup`,
            body: {
                username: testUser.username,
                password: testUser.password
            },
            failOnStatusCode: false
        }).then((duplicateResponse) => {
            expect(duplicateResponse.status).to.eq(200);

            if (typeof duplicateResponse.body === 'object') {
                expect(duplicateResponse.body.errorMessage).to.eq('This user already exist.');
            }

            cy.log('Duplicate registration correctly rejected');
        });

        cy.log('**✅ INTEGRATION TEST COMPLETED SUCCESSFULLY**');
    });
});
