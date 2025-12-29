/**
 * API Helper Utilities
 * 
 * Provides helper functions for API testing
 * 
 * @module utils/apiHelpers
 */

/**
 * Base64 encode credentials (if needed for auth)
 * @param {string} username 
 * @param {string} password 
 * @returns {string} Base64 encoded string
 */
export const encodeCredentials = (username, password) => {
    return btoa(`${username}:${password}`);
};

/**
 * Parse API response body consistently
 * @param {Object} response - Cypress response object
 * @returns {Object} Parsed response data
 */
export const parseApiResponse = (response) => {
    const { status, body, duration, headers } = response;

    let parsedBody;
    let errorMessage = null;
    let isSuccess = false;

    if (typeof body === 'string') {
        if (body === '') {
            isSuccess = true;
            parsedBody = {};
        } else if (body.includes('Auth_token:')) {
            isSuccess = true;
            parsedBody = { authToken: body.replace('Auth_token:', '').trim() };
        } else {
            try {
                parsedBody = JSON.parse(body);
                errorMessage = parsedBody.errorMessage || null;
            } catch {
                parsedBody = { rawBody: body };
            }
        }
    } else if (typeof body === 'object') {
        parsedBody = body;
        errorMessage = body.errorMessage || null;
        isSuccess = !errorMessage;
    }

    return {
        status,
        isSuccess,
        body: parsedBody,
        errorMessage,
        duration,
        headers
    };
};

/**
 * Validate response structure
 * @param {Object} response - Cypress response object
 * @param {Object} expected - Expected structure
 * @returns {boolean} Validation result
 */
export const validateResponseStructure = (response, expected) => {
    const { status, hasBody, hasError, hasToken } = expected;

    let isValid = true;
    const errors = [];

    if (status && response.status !== status) {
        isValid = false;
        errors.push(`Expected status ${status}, got ${response.status}`);
    }

    if (hasBody && !response.body) {
        isValid = false;
        errors.push('Expected body to be present');
    }

    if (hasError) {
        const parsed = parseApiResponse(response);
        if (!parsed.errorMessage) {
            isValid = false;
            errors.push('Expected errorMessage in response');
        }
    }

    if (hasToken) {
        const parsed = parseApiResponse(response);
        if (!parsed.body?.authToken && !response.body?.includes?.('Auth_token:')) {
            isValid = false;
            errors.push('Expected Auth_token in response');
        }
    }

    return { isValid, errors };
};

/**
 * Default export
 */
export default {
    encodeCredentials,
    parseApiResponse,
    validateResponseStructure
};
