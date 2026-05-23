/**
 * Validation utilities for the HBDS Blood Donation App.
 * Centralised here so every auth screen enforces the same rules.
 */

/**
 * Validate an email address format.
 * @param {string} email
 * @returns {{ valid: boolean, message: string }}
 */
export function validateEmail(email) {
    if (!email || email.trim() === '') {
        return { valid: false, message: 'Email address is required.' };
    }

    // Standard RFC-5322 inspired regex for common email formats
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
        return { valid: false, message: 'Please enter a valid email address (e.g. user@example.com).' };
    }

    return { valid: true, message: '' };
}

/**
 * Validate a password against the app's password policy:
 *  - Minimum 6 characters
 *  - At least one uppercase letter
 *  - At least one number
 *
 * @param {string} password
 * @returns {{ valid: boolean, message: string }}
 */
export function validatePassword(password) {
    if (!password || password.length === 0) {
        return { valid: false, message: 'Password is required.' };
    }

    if (password.length < 6) {
        return { valid: false, message: 'Password must be at least 6 characters long.' };
    }

    if (!/[A-Z]/.test(password)) {
        return { valid: false, message: 'Password must contain at least one uppercase letter.' };
    }

    if (!/[0-9]/.test(password)) {
        return { valid: false, message: 'Password must contain at least one number.' };
    }

    return { valid: true, message: '' };
}

/**
 * Run all auth field validations and return the first error found, or null.
 * Pass only the fields you want validated.
 *
 * @param {{ email?: string, password?: string }} fields
 * @returns {string | null}  Error message string, or null when everything is valid.
 */
export function validateAuthFields({ email, password } = {}) {
    if (email !== undefined) {
        const emailResult = validateEmail(email);
        if (!emailResult.valid) return emailResult.message;
    }

    if (password !== undefined) {
        const passwordResult = validatePassword(password);
        if (!passwordResult.valid) return passwordResult.message;
    }

    return null;
}
