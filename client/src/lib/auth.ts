import { apiRequest } from "./queryClient";

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  status: string;
}

export interface AuthResponse {
  user: User;
}

class AuthService {
  private user: User | null = null;
  private listeners: Array<(user: User | null) => void> = [];

  constructor() {
    // Try to restore user from localStorage
    const savedUser = localStorage.getItem("admin_user");
    if (savedUser) {
      try {
        this.user = JSON.parse(savedUser);
      } catch (error) {
        console.error("Failed to parse saved user:", error);
        localStorage.removeItem("admin_user");
      }
    }
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await apiRequest("POST", "/api/auth/login", credentials);
      const authData: AuthResponse = await response.json();
      
      this.user = authData.user;
      localStorage.setItem("admin_user", JSON.stringify(authData.user));
      
      // Notify listeners
      this.listeners.forEach(listener => listener(this.user));
      
      return authData;
    } catch (error) {
      throw new Error("Login failed. Please check your credentials.");
    }
  }

  logout(): void {
    this.user = null;
    localStorage.removeItem("admin_user");
    
    // Notify listeners
    this.listeners.forEach(listener => listener(null));
  }

  getCurrentUser(): User | null {
    return this.user;
  }

  isAuthenticated(): boolean {
    return this.user !== null;
  }

  hasRole(role: string): boolean {
    return this.user?.role === role;
  }

  hasPermission(permission: string): boolean {
    if (!this.user) return false;
    
    // Admin has all permissions
    if (this.user.role === "admin") return true;
    
    // Add more granular permission logic here based on your needs
    switch (permission) {
      case "users:read":
      case "users:write":
      case "products:read":
      case "products:write":
      case "orders:read":
      case "orders:write":
        return this.user.role === "admin";
      case "analytics:read":
        return this.user.role === "admin" || this.user.role === "user";
      default:
        return false;
    }
  }

  onAuthStateChange(listener: (user: User | null) => void): () => void {
    this.listeners.push(listener);
    
    // Return unsubscribe function
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  async refreshUser(): Promise<void> {
    if (!this.user) return;
    
    try {
      const response = await apiRequest("GET", `/api/users/${this.user.id}`);
      const userData = await response.json();
      
      this.user = userData;
      localStorage.setItem("admin_user", JSON.stringify(userData));
      
      // Notify listeners
      this.listeners.forEach(listener => listener(this.user));
    } catch (error) {
      console.error("Failed to refresh user:", error);
      // If refresh fails, logout the user
      this.logout();
    }
  }

  getAuthHeaders(): Record<string, string> {
    return {
      "Content-Type": "application/json",
      // Add authorization header if needed
      // "Authorization": `Bearer ${this.getToken()}`,
    };
  }

  // Helper method to check if user session is expired
  isSessionExpired(): boolean {
    // Since we're using a simple localStorage approach,
    // you might want to implement proper token expiration logic here
    return false;
  }

  // Helper method to handle unauthorized responses
  handleUnauthorized(): void {
    this.logout();
    // Redirect to login page or show login modal
    window.location.href = "/login";
  }
}

// Create a singleton instance
export const authService = new AuthService();

// Hook for React components to use auth state
export function useAuth() {
  const [user, setUser] = useState<User | null>(authService.getCurrentUser());

  useEffect(() => {
    const unsubscribe = authService.onAuthStateChange(setUser);
    return unsubscribe;
  }, []);

  return {
    user,
    login: authService.login.bind(authService),
    logout: authService.logout.bind(authService),
    isAuthenticated: authService.isAuthenticated.bind(authService),
    hasRole: authService.hasRole.bind(authService),
    hasPermission: authService.hasPermission.bind(authService),
    refreshUser: authService.refreshUser.bind(authService),
  };
}

// Import React hooks
import { useState, useEffect } from "react";
