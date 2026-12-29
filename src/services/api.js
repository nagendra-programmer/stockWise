export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export const getAuthToken = () => localStorage.getItem('stockwise_token');

export const apiFetch = (path, options = {}) => {
    const token = getAuthToken();
    const headers = new Headers(options.headers || {});

    if (options.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }

    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    return fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers
    }).then((response) => {
        if (response.status === 401 && token) {
            localStorage.removeItem('stockwise_token');
            localStorage.removeItem('stockwise_user');
            window.dispatchEvent(new Event('stockwise:unauthorized'));
        }
        return response;
    });
};
