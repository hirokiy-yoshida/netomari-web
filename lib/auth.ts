// Simple authentication utilities using localStorage
// This is a mock implementation. Real implementation would use NextAuth.js + Salesforce

const AUTH_KEY = 'netomari_user'
const TOKEN_KEY = 'netomari_token'

export interface AuthUser {
    id: string
    email: string
    firstName: string
    lastName: string
    rank: 'Bronze' | 'Silver' | 'Gold' | 'Platinum'
}

// Get current user from localStorage
export function getCurrentUser(): AuthUser | null {
    if (typeof window === 'undefined') return null

    const userStr = localStorage.getItem(AUTH_KEY)
    if (!userStr) return null

    try {
        return JSON.parse(userStr)
    } catch {
        return null
    }
}

// Check if user is authenticated
export function isAuthenticated(): boolean {
    return getCurrentUser() !== null
}

// Login (mock implementation)
export function login(email: string, password: string): AuthUser | null {
    // Mock validation - in real app, this would call API
    if (email && password.length >= 6) {
        const user: AuthUser = {
            id: 'mock-user-' + Date.now(),
            email,
            firstName: email.split('@')[0],
            lastName: 'User',
            rank: 'Bronze',
        }

        localStorage.setItem(AUTH_KEY, JSON.stringify(user))
        localStorage.setItem(TOKEN_KEY, 'mock-token-' + Date.now())

        return user
    }

    return null
}

// Register new user (mock implementation)
export function register(userData: any): AuthUser | null {
    // Mock registration - in real app, this would call Salesforce API
    const user: AuthUser = {
        id: 'mock-user-' + Date.now(),
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        rank: 'Bronze',
    }

    // Store user data
    localStorage.setItem(AUTH_KEY, JSON.stringify(user))
    localStorage.setItem(TOKEN_KEY, 'mock-token-' + Date.now())
    localStorage.setItem('netomari_user_profile', JSON.stringify(userData))

    return user
}

// Logout
export function logout(): void {
    localStorage.removeItem(AUTH_KEY)
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem('netomari_user_profile')
}

// Get auth token
export function getAuthToken(): string | null {
    if (typeof window === 'undefined') return null
    return localStorage.getItem(TOKEN_KEY)
}
