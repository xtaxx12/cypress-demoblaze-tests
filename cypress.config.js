const { defineConfig } = require('cypress');

module.exports = defineConfig({
    e2e: {
        // Base URL for E2E tests
        baseUrl: 'https://www.demoblaze.com',

        // Spec pattern for test files
        specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',

        // Support file
        supportFile: 'cypress/support/e2e.js',

        // Fixtures folder
        fixturesFolder: 'cypress/fixtures',

        // Screenshots and videos configuration
        screenshotsFolder: 'cypress/screenshots',
        videosFolder: 'cypress/videos',
        video: true,
        screenshotOnRunFailure: true,

        // Viewport configuration
        viewportWidth: 1280,
        viewportHeight: 720,

        // Timeouts
        defaultCommandTimeout: 10000,
        requestTimeout: 15000,
        responseTimeout: 15000,
        pageLoadTimeout: 30000,

        // Retries configuration
        retries: {
            runMode: 2,
            openMode: 0
        },

        // Reporter configuration
        reporter: 'mochawesome',
        reporterOptions: {
            reportDir: 'cypress/reports',
            overwrite: false,
            html: true,
            json: true,
            timestamp: 'mmddyyyy_HHMMss'
        },

        setupNodeEvents(on, config) {
            // Implement node event listeners here
            on('task', {
                log(message) {
                    console.log(message);
                    return null;
                }
            });

            return config;
        },
    },

    // Environment variables
    env: {
        // API Base URL
        apiUrl: 'https://api.demoblaze.com',

        // Test user credentials (for existing user tests)
        existingUser: 'testuser_demoblaze',
        existingPassword: 'Test@123',

        // Timeouts for API
        apiTimeout: 10000
    }
});
