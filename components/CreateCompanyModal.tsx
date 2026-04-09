
import React, { useState } from 'react';
import { CompanyProfile } from '../types';

interface CreateCompanyModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (companyData: Partial<CompanyProfile>) => void;
    isCreating: boolean;
    error?: string | null;
}

const CreateCompanyModal: React.FC<CreateCompanyModalProps> = ({ isOpen, onClose, onSubmit, isCreating, error }) => {
    const [formData, setFormData] = useState<Partial<CompanyProfile>>({
        name: '',
        industry: '',
        website: '',
        description: '',
        contactName: '',
        contactEmail: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };
    
    if (!isOpen) return null;

    const inputClasses = "mt-1 block w-full appearance-none rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-white placeholder-slate-400 shadow-sm focus:border-brand-primary focus:outline-none focus:ring-brand-primary sm:text-sm";
    
    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100] animate-fade-in-up" style={{ animationDuration: '0.2s' }}>
            <form onSubmit={handleSubmit} className="bg-slate-800 p-5 rounded-lg max-w-2xl w-full border border-slate-600 m-4 relative max-h-[90vh] overflow-y-auto">
                <h2 className="text-2xl font-bold text-white mb-3">Crear Nueva Empresa</h2>
                
                {error && (
                    <div className="mb-4 bg-red-500/10 border border-red-500/50 text-red-200 text-sm p-3 rounded-md">
                        {error}
                    </div>
                )}

                <div className="space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-slate-300">Nombre de la Empresa</label>
                            <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required className={inputClasses} />
                        </div>
                        <div>
                            <label htmlFor="industry" className="block text-sm font-medium text-slate-300">Industria</label>
                            <input type="text" name="industry" id="industry" value={formData.industry} onChange={handleChange} required className={inputClasses} />
                        </div>
                    </div>
                     <div>
                        <label htmlFor="website" className="block text-sm font-medium text-slate-300">Sitio Web</label>
                        <input type="url" name="website" id="website" value={formData.website} onChange={handleChange} className={inputClasses} placeholder="https://..."/>
                    </div>
                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-slate-300">Breve descripción</label>
                        <textarea name="description" id="description" value={formData.description} onChange={handleChange} rows={3} className={inputClasses}></textarea>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label htmlFor="contactName" className="block text-sm font-medium text-slate-300">Nombre del Contacto Principal</label>
                            <input type="text" name="contactName" id="contactName" value={formData.contactName} onChange={handleChange} required className={inputClasses} />
                        </div>
                        <div>
                            <label htmlFor="contactEmail" className="block text-sm font-medium text-slate-300">Email de Contacto</label>
                            <input type="email" name="contactEmail" id="contactEmail" value={formData.contactEmail} onChange={handleChange} required className={inputClasses} />
                        </div>
                    </div>
                </div>
                <div className="mt-5 flex justify-end space-x-2">
                    <button type="button" onClick={onClose} disabled={isCreating} className="px-4 py-2 text-sm font-semibold text-slate-200 bg-slate-600 hover:bg-slate-500 rounded-lg disabled:opacity-50">Cancelar</button>
                    <button type="submit" disabled={isCreating} className="px-4 py-2 text-sm font-semibold text-white bg-brand-primary hover:bg-indigo-500 rounded-lg disabled:bg-slate-500 disabled:cursor-not-allowed">
                        {isCreating ? 'Creando...' : 'Crear Empresa'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateCompanyModal;
