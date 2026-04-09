
import React, { useState } from 'react';
import { User } from '../types';

interface MyProfileProps {
    user: User;
    onUpdateProfile: (updatedName: string) => void;
}

const MyProfile: React.FC<MyProfileProps> = ({ user, onUpdateProfile }) => {
    const [isEditingName, setIsEditingName] = useState(false);
    const [name, setName] = useState(user.name);

    const handleSaveName = () => {
        onUpdateProfile(name);
        setIsEditingName(false);
    };

    const inputClasses = "mt-1 block w-full appearance-none rounded-sm border border-white/10 bg-[#0a0a0a] px-3 py-2 text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 sm:text-sm font-mono disabled:opacity-50 disabled:cursor-not-allowed transition-colors";
    const labelClasses = "block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 font-mono";

    return (
        <div className="space-y-6 animate-fade-in-up pb-10">
            <div className="border-b border-white/10 pb-4">
                <h1 className="text-3xl font-bold text-white font-display">Mi Perfil</h1>
                <p className="text-xs text-slate-400 font-mono mt-1">Configuración de agente y credenciales de acceso.</p>
            </div>

            {/* Profile Information */}
            <div className="cyber-panel">
                <div className="p-5 border-b border-white/10 bg-white/[0.02]">
                    <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-sm shadow-[0_0_5px_#10b981]"></span>
                        Datos del Agente
                    </h2>
                </div>
                <div className="p-6 space-y-5">
                    <div>
                        <label htmlFor="name" className={labelClasses}>Nombre de Operador</label>
                        <div className="flex items-center space-x-3 mt-1">
                            <input type="text" name="name" id="name" value={name} onChange={(e) => setName(e.target.value)} disabled={!isEditingName} className={inputClasses} />
                             {!isEditingName ? (
                                <button onClick={() => setIsEditingName(true)} className="cyber-button-secondary px-4 py-2 text-[10px]">Editar</button>
                            ) : (
                                <>
                                    <button onClick={handleSaveName} className="cyber-button px-4 py-2 text-[10px]">Guardar</button>
                                    <button onClick={() => { setIsEditingName(false); setName(user.name); }} className="cyber-button-secondary px-3 py-2 text-[10px]">X</button>
                                </>
                            )}
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="email" className={labelClasses}>Identificador (Email)</label>
                            <input type="email" name="email" id="email" value={user.email} disabled className={inputClasses} />
                        </div>
                         <div>
                            <label htmlFor="plan" className={labelClasses}>Nivel de Acceso</label>
                            <input type="text" name="plan" id="plan" value={user.plan} disabled className={inputClasses} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Change Password */}
            <div className="cyber-panel">
                 <div className="p-5 border-b border-white/10 bg-white/[0.02]">
                    <h2 className="text-sm font-bold text-white uppercase tracking-wider">Credenciales de Seguridad</h2>
                </div>
                <div className="p-6 space-y-4">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div>
                            <label htmlFor="current-password" className={labelClasses}>Contraseña Actual</label>
                            <input type="password" name="current-password" id="current-password" className={inputClasses} />
                        </div>
                         <div>
                            <label htmlFor="new-password" className={labelClasses}>Nueva Contraseña</label>
                            <input type="password" name="new-password" id="new-password" className={inputClasses} />
                        </div>
                     </div>
                </div>
                <div className="p-4 bg-white/[0.02] border-t border-white/10 flex justify-end rounded-b-lg">
                    <button className="cyber-button px-6 py-2 text-[10px]">Actualizar Credenciales</button>
                </div>
            </div>

             {/* Danger Zone */}
            <div className="cyber-panel border-red-500/20">
                 <div className="p-5 border-b border-red-500/20 bg-red-900/5">
                    <h2 className="text-sm font-bold text-red-400 uppercase tracking-wider flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                        Zona de Peligro
                    </h2>
                </div>
                <div className="p-6 flex justify-between items-center">
                    <div>
                        <p className="text-sm font-bold text-white mb-1">Terminar Operaciones</p>
                        <p className="text-xs text-slate-400 font-mono">Eliminar cuenta y purgar todos los datos asociados.</p>
                    </div>
                    <button onClick={() => alert("Esta acción es simulada.")} className="px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-red-400 border border-red-500/30 hover:bg-red-500/10 rounded-sm transition-colors">Eliminar Cuenta</button>
                </div>
            </div>

        </div>
    );
};

export default MyProfile;
