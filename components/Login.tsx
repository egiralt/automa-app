
import React, { useState } from 'react';
import { GoogleIcon, InstagramIcon, TwitterIcon, FacebookIcon } from './icons/SocialIcons';
import { authService, AuthResponse } from '../services/authService';

interface LoginProps {
  onLoginSuccess: (authData: AuthResponse) => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState(''); 
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
        let response: AuthResponse;
        if (isLogin) {
            response = await authService.login(email, password);
        } else {
            const userToRegister = username || email.split('@')[0];
            response = await authService.register(userToRegister, email, password);
        }
        
        localStorage.setItem('automa_jwt', response.jwt);
        onLoginSuccess(response);

    } catch (err) {
        console.error("Auth error:", err);
        setError((err as Error).message);
    } finally {
        setIsLoading(false);
    }
  };

  const inputClasses = "appearance-none rounded-sm relative block w-full px-3 py-3 border border-slate-700 bg-black/50 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary sm:text-sm font-mono transition-colors";

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-8 px-4 sm:px-6 cyber-grid">
      <div className="max-w-md w-full space-y-4 bg-black border border-white/10 p-8 rounded-sm shadow-[0_0_40px_rgba(0,0,0,0.8)] backdrop-blur-sm">
        <div>
          <h2 className="mt-2 text-center text-2xl font-display font-bold text-white uppercase tracking-widest">
            {isLogin ? 'Acceso al Sistema' : 'Registro de Agente'}
          </h2>
        </div>
        <div className="flex justify-center bg-slate-900 p-1 rounded-sm border border-white/5">
          <button
            onClick={() => { setIsLogin(true); setError(null); }}
            className={`w-full py-1.5 rounded-sm font-mono text-xs font-bold uppercase transition-all ${isLogin ? 'bg-brand-primary text-black shadow-sm' : 'text-slate-400 hover:text-white'}`}
          >
            Login
          </button>
          <button
            onClick={() => { setIsLogin(false); setError(null); }}
            className={`w-full py-1.5 rounded-sm font-mono text-xs font-bold uppercase transition-all ${!isLogin ? 'bg-brand-primary text-black shadow-sm' : 'text-slate-400 hover:text-white'}`}
          >
            Registro
          </button>
        </div>
        
        {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono p-3 rounded-sm">
                &gt; Error: {error}
            </div>
        )}

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {!isLogin && (
                 <div>
                 <label htmlFor="username" className="sr-only">Nombre de usuario</label>
                 <input
                   id="username"
                   name="username"
                   type="text"
                   autoComplete="username"
                   required={!isLogin}
                   className={inputClasses}
                   placeholder="ID DE USUARIO"
                   value={username}
                   onChange={(e) => setUsername(e.target.value)}
                 />
               </div>
            )}
            <div>
              <label htmlFor="email-address" className="sr-only">Correo electrónico</label>
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                className={inputClasses}
                placeholder="CORREO ELECTRÓNICO"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">Contraseña</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className={inputClasses}
                placeholder="CONTRASEÑA"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-xs font-display font-bold uppercase tracking-widest rounded-sm text-black bg-brand-primary hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary transition-all disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed hover:shadow-[0_0_15px_rgba(16,185,129,0.4)]"
            >
              {isLoading ? (
                  <span className="animate-pulse">Procesando...</span>
              ) : (
                 isLogin ? 'Conectar' : 'Inicializar'
              )}
            </button>
          </div>
        </form>
        
        <div className="relative flex py-3 items-center">
            <div className="flex-grow border-t border-slate-800"></div>
            <span className="flex-shrink mx-4 text-slate-600 text-[10px] uppercase font-mono">Acceso Alternativo</span>
            <div className="flex-grow border-t border-slate-800"></div>
        </div>
        
        <div className="grid grid-cols-4 gap-3">
            {[GoogleIcon, InstagramIcon, TwitterIcon, FacebookIcon].map((Icon, i) => (
                <button key={i} className="w-full inline-flex justify-center py-2 px-4 border border-slate-700/50 rounded-sm bg-slate-900/50 text-white hover:bg-slate-800 hover:border-brand-primary/30 transition-colors">
                    <Icon />
                </button>
            ))}
        </div>
      </div>
    </div>
  );
};

export default Login;
