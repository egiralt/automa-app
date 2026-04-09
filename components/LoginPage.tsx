
import React, { useState } from 'react';
import { authService } from '../services/authService';
import { Target, Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';

interface LoginPageProps {
  onLoginSuccess: () => void;
  onCancel: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess, onCancel }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      await authService.login(email, password);
      onLoginSuccess();
    } catch (err) {
      setError('Credenciales inválidas. Intente nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#020202] relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 cyber-grid opacity-10"></div>
        {/* Updated Gradient to Emerald */}
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/10 to-transparent pointer-events-none"></div>

        <div className="w-full max-w-md relative z-10 px-6">
            <div className="bg-[#080808] border border-white/10 p-8 md:p-10 rounded-2xl shadow-2xl relative overflow-hidden">
                {/* Top Glow - Emerald */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-50"></div>
                
                <div className="text-center mb-8 flex flex-col items-center">
                    <img 
                        src="https://res.cloudinary.com/dwku96esr/image/upload/v1764718788/Automa_logo_-_x512_wzdhq5.png" 
                        alt="Automa" 
                        className="h-16 w-auto object-contain mb-4 drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]" 
                    />
                    <p className="text-slate-500 font-mono text-xs">Identifícate para acceder al Reactor.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                        <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400 ml-1">Email Corporativo</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                            <input 
                                type="email" 
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-black/50 border border-white/10 rounded-lg py-3 pl-10 pr-4 text-white text-sm focus:border-emerald-500/50 focus:outline-none transition-colors font-mono placeholder:text-slate-700"
                                placeholder="nombre@empresa.com"
                                required
                            />
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400 ml-1">Contraseña</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                            <input 
                                type="password" 
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-black/50 border border-white/10 rounded-lg py-3 pl-10 pr-4 text-white text-sm focus:border-emerald-500/50 focus:outline-none transition-colors font-mono placeholder:text-slate-700"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="flex items-center gap-2 text-red-400 text-xs bg-red-900/10 p-3 rounded border border-red-900/30">
                            <AlertCircle size={14} /> {error}
                        </div>
                    )}

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-black font-bold tracking-widest rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)]"
                    >
                        {loading ? (
                            <span className="animate-pulse">AUTENTICANDO...</span>
                        ) : (
                            <>ACCEDER <ArrowRight size={16} /></>
                        )}
                    </button>

                    <button 
                        type="button"
                        onClick={onCancel}
                        className="w-full py-2 text-slate-500 hover:text-white text-xs font-mono uppercase tracking-widest transition-colors"
                    >
                        Cancelar
                    </button>
                </form>
            </div>
            
            <div className="text-center mt-8">
                <p className="text-[10px] text-slate-600 font-mono">
                    By logging in, you accept the <span className="text-slate-400 underline cursor-pointer">Terms of Simulation</span>.
                </p>
            </div>
        </div>
    </div>
  );
};

export default LoginPage;
