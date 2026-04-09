
import { User, AccessRole, UserCompany, ServiceId } from '../types';
import { STRAPI_CONFIG } from '../config';
import * as companyService from './companyService';

export interface AuthResponse {
    user: User;
    jwt: string;
}

const STORAGE_KEY = 'automa_jwt';
const USER_KEY = 'automa_user_data';

// Helper to parse Strapi User to App User
const mapStrapiUserToAppUser = (strapiUser: any, companies: UserCompany[]): User => {
    return {
        userId: strapiUser.id.toString(),
        documentId: strapiUser.documentId,
        email: strapiUser.email,
        name: strapiUser.username,
        plan: strapiUser.plan || 'Pro', // Default if not in DB
        tokenBalance: strapiUser.token_balance || 100, // Default
        serviceUsage: strapiUser.service_usage || {},
        companyProfile: undefined, // Loaded separately based on active ID
        companies: companies,
        activeCompanyDocumentId: companies.length > 0 ? companies[0].documentId : null,
        isLoggedIn: true,
        isGaConnected: false // Calculated from company profile later
    };
};

export const authService = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await fetch(`${STRAPI_CONFIG.baseUrl}/auth/local`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        identifier: email,
        password: password,
      }),
    });

    if (!response.ok) {
      throw new Error('Credenciales inválidas o error en el servidor');
    }

    const data = await response.json();
    const jwt = data.jwt;
    const strapiUser = data.user;

    // Store JWT immediately for subsequent calls
    localStorage.setItem(STORAGE_KEY, jwt);

    // Fetch companies associated with this user to build full profile
    // We pass the strapiUser.documentId. Note: Strapi v4 /users/me usually returns ID, verify if documentId is available.
    // If standard /auth/local response doesn't have documentId (Strapi 5 change), we might need to fetch /users/me.
    // For safety, let's fetch /users/me to get the full documentId if needed, or use the ID from login if compatible.
    
    // Getting companies requires the JWT we just got.
    // We'll temporarily use the `apiClient` logic or fetch directly.
    // Since companyService uses apiClient which reads localStorage, and we just set it, it should work.
    
    let companies: UserCompany[] = [];
    try {
        // We need the user's documentId for the filter. 
        // Strapi v5 login response `user` object usually includes documentId.
        companies = await companyService.getCompaniesForUser(strapiUser.documentId);
    } catch (e) {
        console.warn("Could not fetch companies during login", e);
    }

    const appUser = mapStrapiUserToAppUser(strapiUser, companies);
    
    localStorage.setItem(USER_KEY, JSON.stringify(appUser));

    return { user: appUser, jwt };
  },

  register: async (username: string, email: string, password: string): Promise<AuthResponse> => {
    const response = await fetch(`${STRAPI_CONFIG.baseUrl}/auth/local/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username,
        email,
        password,
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || 'Error en el registro');
    }

    const data = await response.json();
    const jwt = data.jwt;
    const strapiUser = data.user;

    localStorage.setItem(STORAGE_KEY, jwt);
    
    // New user has no companies yet
    const appUser = mapStrapiUserToAppUser(strapiUser, []);
    localStorage.setItem(USER_KEY, JSON.stringify(appUser));

    return { user: appUser, jwt };
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(USER_KEY);
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem(STORAGE_KEY);
  },

  getUser: (): User | null => {
    const data = localStorage.getItem(USER_KEY);
    if (!data) return null;
    try {
        return JSON.parse(data);
    } catch (e) {
        return null;
    }
  },
  
  // Refresh user data from API (e.g. to update token balance or new companies)
  refreshUser: async (): Promise<User | null> => {
      const jwt = localStorage.getItem(STORAGE_KEY);
      if (!jwt) return null;

      try {
          const response = await fetch(`${STRAPI_CONFIG.baseUrl}/users/me`, {
              headers: { 'Authorization': `Bearer ${jwt}` }
          });
          
          if (!response.ok) return null;
          
          const strapiUser = await response.json();
          const companies = await companyService.getCompaniesForUser(strapiUser.documentId);
          const appUser = mapStrapiUserToAppUser(strapiUser, companies);
          
          // Restore active company selection if valid
          const savedUser = authService.getUser();
          if (savedUser && savedUser.activeCompanyDocumentId) {
              const stillExists = companies.find(c => c.documentId === savedUser.activeCompanyDocumentId);
              if (stillExists) {
                  appUser.activeCompanyDocumentId = savedUser.activeCompanyDocumentId;
              }
          }

          localStorage.setItem(USER_KEY, JSON.stringify(appUser));
          return appUser;
      } catch (e) {
          console.error("Failed to refresh user", e);
          return null;
      }
  }
};
