// This file will contain utility functions that can be used across the project.

/**
 * Gets the currently logged-in user from session storage.
 * @returns {object | null} The user object or null if not logged in.
 */
function getLoggedInUser() {
    const userJson = sessionStorage.getItem('loggedInUser');
    return userJson ? JSON.parse(userJson) : null;
}
