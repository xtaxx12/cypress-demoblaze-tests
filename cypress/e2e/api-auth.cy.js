import { faker } from '@faker-js/faker';

describe('API Authentication Tests - Demoblaze', () => {

    const API_URL = Cypress.env('apiUrl');

    let generatedUser = {
        username: '',
        password: ''
    };

    const generateUniqueUsername = () => {
        const timestamp = Date.now();
        const randomSuffix = faker.string.alphanumeric(6);
        return `testuser_${timestamp}_${randomSuffix}`;
    };

    const generatePassword = () => {
        return faker.internet.password({
            length: 12,
            memorable: false,
            pattern: /[A-Za-z0-9!@#$%]/
        });
    };

    before(() => {
        generatedUser.username = generateUniqueUsername();
        generatedUser.password = generatePassword();
    });

    describe('POST /signup - User Registration', () => {

        it('should successfully create a new user with random credentials', () => {
            cy.request({
                method: 'POST',
                url: `${API_URL}/signup`,
                body: {
                    username: generatedUser.username,
                    password: generatedUser.password
                },
                failOnStatusCode: false
            }).then((response) => {
                expect(response.status).to.eq(200);

                if (typeof response.body === 'string') {
                    expect(response.body).to.eq('');
                } else if (typeof response.body === 'object') {
                    expect(response.body).to.not.have.property('errorMessage');
                }

                expect(response.headers).to.have.property('content-type');
            });
        });

        it('should return error when creating an existing user', () => {
            cy.request({
                method: 'POST',
                url: `${API_URL}/signup`,
                body: {
                    username: generatedUser.username,
                    password: generatedUser.password
                },
                failOnStatusCode: false
            }).then((response) => {
                expect(response.status).to.eq(200);

                if (typeof response.body === 'object') {
                    expect(response.body).to.have.property('errorMessage');
                    expect(response.body.errorMessage).to.eq('This user already exist.');
                } else if (typeof response.body === 'string') {
                    expect(response.body).to.include('already exist');
                }
            });
        });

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
                expect(response.status).to.be.oneOf([200, 400, 500]);
            });
        });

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
                expect(response.status).to.be.oneOf([200, 400, 500]);
            });
        });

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
                expect(response.status).to.be.oneOf([200, 400, 500]);
            });
        });
    });

    describe('POST /login - User Authentication', () => {

        it('should successfully login with valid credentials', () => {
            cy.request({
                method: 'POST',
                url: `${API_URL}/login`,
                body: {
                    username: generatedUser.username,
                    password: generatedUser.password
                },
                failOnStatusCode: false
            }).then((response) => {
                expect(response.status).to.eq(200);

                if (typeof response.body === 'string') {
                    expect(response.body).to.include('Auth_token:');
                } else if (typeof response.body === 'object') {
                    expect(response.body).to.have.property('Auth_token');
                }

                expect(response.duration).to.be.lessThan(5000);
            });
        });

        it('should return error for non-existent user', () => {
            const nonExistentUser = `nonexistent_${Date.now()}_${faker.string.alphanumeric(8)}`;

            cy.request({
                method: 'POST',
                url: `${API_URL}/login`,
                body: {
                    username: nonExistentUser,
                    password: 'RandomPassword123'
                },
                failOnStatusCode: false
            }).then((response) => {
                expect(response.status).to.eq(200);

                if (typeof response.body === 'object') {
                    expect(response.body).to.have.property('errorMessage');
                    expect(response.body.errorMessage).to.eq('User does not exist.');
                } else if (typeof response.body === 'string') {
                    expect(response.body).to.include('does not exist');
                }
            });
        });

        it('should return error for wrong password', () => {
            cy.request({
                method: 'POST',
                url: `${API_URL}/login`,
                body: {
                    username: generatedUser.username,
                    password: 'WrongPassword123!'
                },
                failOnStatusCode: false
            }).then((response) => {
                expect(response.status).to.eq(200);

                if (typeof response.body === 'object') {
                    expect(response.body).to.have.property('errorMessage');
                    expect(response.body.errorMessage).to.eq('Wrong password.');
                } else if (typeof response.body === 'string') {
                    expect(response.body).to.include('Wrong password');
                }
            });
        });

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
                expect(response.status).to.be.oneOf([200, 400, 401, 500]);
            });
        });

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
                expect(response).to.have.property('status');
                expect(response).to.have.property('body');
                expect(response).to.have.property('headers');
                expect(response).to.have.property('duration');
                expect(response.status).to.eq(200);
            });
        });
    });

    describe('API Security Validations', () => {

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
                if (typeof response.body === 'string') {
                    expect(response.body).to.not.include('Auth_token:');
                } else if (typeof response.body === 'object') {
                    expect(response.body).to.not.have.property('Auth_token');
                }
            });
        });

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
                expect(response.status).to.be.oneOf([200, 400, 500]);
            });
        });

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
                expect(response.status).to.be.oneOf([200, 400, 413, 500]);
            });
        });
    });

    describe('API Performance Tests', () => {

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
                expect(response.duration).to.be.lessThan(5000);
            });
        });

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
                expect(response.duration).to.be.lessThan(3000);
            });
        });
    });
});

describe('API Integration: Complete Auth Flow', () => {

    const API_URL = Cypress.env('apiUrl');
    let testUser;

    before(() => {
        testUser = {
            username: `integration_${Date.now()}_${faker.string.alphanumeric(6)}`,
            password: faker.internet.password({ length: 12 })
        };
    });

    it('should complete full registration and login flow', () => {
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
        });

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

            if (typeof loginResponse.body === 'string') {
                expect(loginResponse.body).to.include('Auth_token:');
            }
        });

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
        });
    });
});
