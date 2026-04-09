
export interface User {
  id: string;
  email: string;
  name: string;
  plan: 'STARTER' | 'PRO' | 'ENTERPRISE';
}

const STORAGE_KEY = 'automa_auth_token';
const USER_KEY = 'automa_user_data';

export const authService = {
  login: async (email: string, password: string): Promise<User> => {
    // Simulación de delay de red
    await new Promise(resolve => setTimeout(resolve, 800));

    if (!email.includes('@') || password.length < 4) {
      throw new Error("Credenciales inválidas");
    }

    // Mock User Generation
    const user: User = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      name: email.split('@')[0],
      plan: 'PRO' // Por defecto asignamos PRO para la demo
    };

    localStorage.setItem(STORAGE_KEY, 'mock-jwt-token-' + Date.now());
    localStorage.setItem(USER_KEY, JSON.stringify(user));

    return user;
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
    return data ? JSON.parse(data) : null;
  }
};
