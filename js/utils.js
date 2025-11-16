// js/utils.js
export const errorLog = [];
export function logError(message, context = {}) {
    console.error(message, context);
    errorLog.push({ timestamp: new Date(), message, context });
    if (errorLog.length > 100) {
        errorLog.shift();
    }
}

export function sanitizeText(text, maxLength = 100) {
    if (typeof text !== 'string') {
        logError('Invalid input for sanitizeText: not a string', { input: text });
        return '';
    }
    // Basic sanitization: remove script tags and limit length
    return text.replace(/<script.*?>.*?<\/script>/gi, '').slice(0, maxLength);
}

export function safeQuerySelector(selector) {
    try {
        return document.querySelector(selector);
    } catch (e) {
        logError(`safeQuerySelector failed for: ${selector}`, { error: e.message });
        return null;
    }
}

export function safeQuerySelectorAll(selector) {
    try {
        return document.querySelectorAll(selector);
    } catch (e) {
        logError(`safeQuerySelectorAll failed for: ${selector}`, { error: e.message });
        return [];
    }
}
