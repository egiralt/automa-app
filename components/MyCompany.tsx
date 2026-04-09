
import React, { useState, useRef, useEffect } from 'react';
import { CompanyProfile, CompanyDocument, DocumentCategory, DocumentStatus, AccessRole } from '../types';

interface MyCompanyProps {
    profile: CompanyProfile;
    documents: CompanyDocument[];
    onUpdateProfile: (updatedProfile: CompanyProfile) => void;
    onAddDocument: (file: File, category: DocumentCategory) => void;
    onUpdateDocumentStatus: (docDocumentId: string, status: DocumentStatus) => void;
    onUpdateLogo: (file: File) => void;
    onDeleteLogo: () => void;
    isGaConnected: boolean;
    onConnectGoogleAnalytics: () => void;
    isGcalConnected: boolean;
    onConnectGoogleCalendar: () => void;
    role?: AccessRole; // Passed from parent
}

const statusColors: { [key in DocumentStatus]: string } = {
  [DocumentStatus.PROCESSED]: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
  [DocumentStatus.UPDATED]: 'text-blue-400 border-blue-500/30 bg-blue-500/10',
  [DocumentStatus.ERROR]: 'text-red-400 border-red-500/30 bg-red-500/10',
  [DocumentStatus.ARCHIVED]: 'text-slate-400 border-slate-500/30 bg-slate-500/10',
};


const UploadModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onUpload: (file: File, category: DocumentCategory) => void;
}> = ({ isOpen, onClose, onUpload }) => {
    const [file, setFile] = useState<File | null>(null);
    const [category, setCategory] = useState<DocumentCategory>(DocumentCategory.BRAND_GUIDE);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
             const selectedFile = e.target.files[0];
            const allowedExtensions = ['.odf', '.odt', '.ods', '.odp'];
            const fileExtension = selectedFile.name.slice(selectedFile.name.lastIndexOf('.'));

            if (allowedExtensions.includes(fileExtension.toLowerCase())) {
                setFile(selectedFile);
            } else {
                alert("Por favor, sube un archivo en formato ODF (Open Document Format).");
                e.target.value = '';
                setFile(null);
            }
        }
    };

    const handleSubmit = () => {
        if (file && category) {
            onUpload(file, category);
            onClose();
            setFile(null);
        } else {
            alert("Por favor, selecciona un archivo y una categoría.");
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in-up" style={{ animationDuration: '0.2s' }}>
            <div className="cyber-panel p-6 max-w-lg w-full">
                <h2 className="text-xl font-display font-bold text-white mb-6 border-b border-white/10 pb-2">Subir Nuevo Documento</h2>
                <div className="space-y-4">
                     <div>
                        <label htmlFor="category" className="block text-[10px] font-mono uppercase tracking-widest text-slate-400 mb-1">Categoría</label>
                        <select
                            id="category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                            className="cyber-input w-full p-2"
                        >
                            {Object.values(DocumentCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                    </div>
                    <div>
                         <label htmlFor="file-upload" className="block text-[10px] font-mono uppercase tracking-widest text-slate-400 mb-1">Archivo (Formato ODF)</label>
                        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-white/10 border-dashed rounded-sm hover:border-emerald-500/50 transition-colors bg-black/30">
                            <div className="space-y-1 text-center">
                                <svg className="mx-auto h-12 w-12 text-slate-500" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></svg>
                                <div className="flex text-xs text-slate-400 font-mono">
                                    <label htmlFor="file-upload-input" className="relative cursor-pointer rounded font-medium text-emerald-400 hover:text-emerald-300 focus-within:outline-none">
                                        <span>Selecciona un archivo</span>
                                        <input id="file-upload-input" ref={fileInputRef} onChange={handleFileChange} type="file" className="sr-only" accept=".odf,.odt,.ods,.odp" />
                                    </label>
                                </div>
                                <p className="text-[10px] text-slate-500 font-mono">{file ? file.name : 'ODF, ODT, ODS, ODP'}</p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="cyber-button-secondary px-4 py-2 text-xs">Cancelar</button>
                    <button onClick={handleSubmit} disabled={!file} className="cyber-button px-4 py-2 text-xs disabled:opacity-50 disabled:cursor-not-allowed">Subir</button>
                </div>
            </div>
        </div>
    );
};

const MyCompany: React.FC<MyCompanyProps> = ({ profile, documents, onUpdateProfile, onAddDocument, onUpdateDocumentStatus, onUpdateLogo, onDeleteLogo, isGaConnected, onConnectGoogleAnalytics, isGcalConnected, onConnectGoogleCalendar, role }) => {
    const [activeTab, setActiveTab] = useState<'profile' | 'documents' | 'integrations'>('profile');
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<CompanyProfile>(profile);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const logoInputRef = useRef<HTMLInputElement>(null);

    // Sync formData when the profile prop changes from above (e.g., after logo update)
    useEffect(() => {
        setFormData(profile);
    }, [profile]);

    const isEditor = role === AccessRole.EDITOR;

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

     const handleChannelsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value } = e.target;
        setFormData(prev => ({ ...prev, authorizedChannels: value.split(',').map(s => s.trim()) }));
    };

    const handleSave = () => {
        onUpdateProfile(formData);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setFormData(profile);
        setIsEditing(false);
    };
    
    const handleLogoButtonClick = () => {
        logoInputRef.current?.click();
    };

    const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (file.size > 2 * 1024 * 1024) { // 2MB limit
                alert("El archivo es demasiado grande. El límite es 2MB.");
                return;
            }
            onUpdateLogo(file);
        }
    };

    const visibleDocuments = documents.filter(doc => doc.status !== DocumentStatus.ARCHIVED);
    
    const MainTabButton: React.FC<{label: string, isActive: boolean, onClick: () => void}> = ({ label, isActive, onClick }) => (
        <button
            onClick={onClick}
            className={`py-2 px-4 text-[10px] font-bold uppercase tracking-widest transition-all border-b-2 ${
            isActive
                ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
                : 'border-transparent text-slate-500 hover:text-slate-300 hover:bg-white/5'
            }`}
        >
            {label}
        </button>
    );

    return (
        <div className="space-y-6 animate-fade-in-up pb-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-white/10 pb-4">
                <div>
                    <h1 className="text-3xl font-bold text-white">Configuración de Empresa</h1>
                    <p className="text-xs text-slate-400 font-mono mt-1">Sistema de gestión de identidad corporativa y conexiones.</p>
                </div>
                <span className={`text-[10px] px-3 py-1 font-mono uppercase tracking-widest border ${isEditor ? 'border-emerald-500/50 text-emerald-400 bg-emerald-500/10' : 'border-yellow-500/50 text-yellow-400 bg-yellow-500/10'}`}>
                    Rol: {role || 'Reader'}
                </span>
            </div>

            <div className="border-b border-white/10">
                <nav className="-mb-px flex space-x-1">
                    <MainTabButton label="Perfil y Logo" isActive={activeTab === 'profile'} onClick={() => setActiveTab('profile')} />
                    <MainTabButton label="Documentos RAG" isActive={activeTab === 'documents'} onClick={() => setActiveTab('documents')} />
                    <MainTabButton label="Integraciones" isActive={activeTab === 'integrations'} onClick={() => setActiveTab('integrations')} />
                </nav>
            </div>
            
            {activeTab === 'profile' && (
                <div className="cyber-panel">
                    <div className="p-5 flex justify-between items-center border-b border-white/10 bg-white/[0.02]">
                        <h2 className="text-sm font-bold text-white uppercase tracking-wider">Detalles de la Entidad</h2>
                        {!isEditing && isEditor && (
                             <button onClick={() => setIsEditing(true)} className="flex items-center text-[10px] font-bold uppercase tracking-widest text-emerald-400 hover:text-white transition-colors">
                                <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L16.732 3.732z" /></svg>
                                Editar
                            </button>
                        )}
                    </div>
                    
                    <div className="p-6 grid grid-cols-1 lg:grid-cols-4 gap-8">
                        <div className="lg:col-span-1 flex flex-col items-center text-center">
                             <div className="flex-shrink-0 mb-4 relative group">
                                {profile.logoUrl ? (
                                    <img src={profile.logoUrl} alt="Logo actual" className="w-32 h-32 rounded-full object-cover border-2 border-emerald-500/30 shadow-[0_0_20px_-5px_rgba(16,185,129,0.3)]" />
                                ) : (
                                    <div className="w-32 h-32 rounded-full bg-black border-2 border-white/10 flex items-center justify-center shadow-inner">
                                        <span className="text-4xl font-display text-slate-600">{profile.name.charAt(0)}</span>
                                    </div>
                                )}
                            </div>
                            <div className="space-y-2 w-full">
                                <input type="file" ref={logoInputRef} onChange={handleLogoFileChange} className="hidden" accept="image/png, image/jpeg, image/gif, image/svg+xml" />
                                <button onClick={handleLogoButtonClick} disabled={!isEditor} className="w-full cyber-button-secondary py-2 text-[10px]">
                                    {profile.logoUrl ? 'Cambiar Logo' : 'Subir Logo'}
                                </button>
                                {profile.logoUrl && isEditor && (
                                    <button onClick={onDeleteLogo} className="w-full py-2 text-[10px] font-mono uppercase tracking-widest text-red-400 hover:text-red-300 border border-red-500/20 hover:bg-red-500/10 transition-colors rounded-sm">
                                        Eliminar
                                    </button>
                                )}
                                <p className="text-[9px] text-slate-600 font-mono mt-2">PNG, JPG, GIF. Máx 2MB.</p>
                            </div>
                        </div>

                        <div className="lg:col-span-3 space-y-6">
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="name" className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Nombre de la Empresa</label>
                                    <input type="text" name="name" id="name" value={formData.name} onChange={handleInputChange} disabled={!isEditing} className="cyber-input w-full p-2" />
                                </div>
                                <div>
                                    <label htmlFor="industry" className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Industria / Sector</label>
                                    <input type="text" name="industry" id="industry" value={formData.industry} onChange={handleInputChange} disabled={!isEditing} className="cyber-input w-full p-2" />
                                </div>
                                <div className="sm:col-span-2">
                                    <label htmlFor="website" className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Sitio Web</label>
                                    <input type="text" name="website" id="website" value={formData.website} onChange={handleInputChange} disabled={!isEditing} className="cyber-input w-full p-2" />
                                </div>
                            </div>

                            <div className="pt-6 border-t border-white/5 space-y-4">
                                 <div>
                                    <label htmlFor="description" className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Descripción</label>
                                    <textarea name="description" id="description" value={formData.description} onChange={handleInputChange} disabled={!isEditing} className="cyber-input w-full p-2" rows={3} />
                                </div>
                                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor="targetAudience" className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Público Objetivo</label>
                                        <textarea name="targetAudience" id="targetAudience" value={formData.targetAudience} onChange={handleInputChange} disabled={!isEditing} className="cyber-input w-full p-2" rows={2} />
                                    </div>
                                    <div>
                                        <label htmlFor="communicationStyle" className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Estilo de Comunicación</label>
                                        <textarea name="communicationStyle" id="communicationStyle" value={formData.communicationStyle} onChange={handleInputChange} disabled={!isEditing} className="cyber-input w-full p-2" rows={2} />
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="authorizedChannels" className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Canales Autorizados</label>
                                    <input type="text" name="authorizedChannels" id="authorizedChannels" value={formData.authorizedChannels.join(', ')} onChange={handleChannelsChange} disabled={!isEditing} className="cyber-input w-full p-2" placeholder="Ej: Instagram, TikTok, X"/>
                                </div>
                            </div>
                             <div className="pt-6 border-t border-white/5 grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="contactName" className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Contacto Principal</label>
                                    <input type="text" name="contactName" id="contactName" value={formData.contactName} onChange={handleInputChange} disabled={!isEditing} className="cyber-input w-full p-2" />
                                </div>
                                <div>
                                    <label htmlFor="contactEmail" className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Email de Contacto</label>
                                    <input type="email" name="contactEmail" id="contactEmail" value={formData.contactEmail} onChange={handleInputChange} disabled={!isEditing} className="cyber-input w-full p-2" />
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {isEditing && (
                        <div className="p-4 bg-white/[0.02] flex justify-end space-x-3 border-t border-white/10 rounded-b-lg">
                            <button onClick={handleCancel} className="cyber-button-secondary px-6 py-2 text-xs">Cancelar</button>
                            <button onClick={handleSave} className="cyber-button px-6 py-2 text-xs">Guardar Cambios</button>
                        </div>
                    )}
                </div>
            )}
            
            {activeTab === 'documents' && (
                <div className="cyber-panel overflow-hidden">
                     <div className="p-5 flex justify-between items-center border-b border-white/10 bg-white/[0.02]">
                        <h2 className="text-sm font-bold text-white uppercase tracking-wider">Base de Conocimiento (RAG)</h2>
                        {isEditor && (
                            <button onClick={() => setIsModalOpen(true)} className="cyber-button px-4 py-2 text-[10px] flex items-center gap-2">
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                                Subir Documento
                            </button>
                        )}
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-left">
                            <thead className="bg-emerald-900/10 text-[10px] uppercase tracking-widest text-slate-400 font-mono">
                                <tr>
                                    <th className="px-6 py-3 font-medium">Documento</th>
                                    <th className="px-6 py-3 font-medium">Categoría</th>
                                    <th className="px-6 py-3 font-medium">Estado</th>
                                    <th className="px-6 py-3 font-medium">Fecha</th>
                                    <th className="px-6 py-3 font-medium text-right">Acciones</th>
                                </tr>
                            </thead>
                             <tbody className="divide-y divide-white/5 font-mono text-sm">
                                {visibleDocuments.map(doc => (
                                    <tr key={doc.documentId} className="hover:bg-white/5 transition-colors group">
                                        <td className="px-6 py-4 font-bold text-white">{doc.name}</td>
                                        <td className="px-6 py-4 text-slate-400">{doc.category}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2 py-1 text-[10px] font-bold uppercase tracking-wider border ${statusColors[doc.status]}`}>
                                                {doc.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 text-xs">{doc.submittedDate}</td>
                                        <td className="px-6 py-4 text-right space-x-3">
                                            {isEditor && doc.status === DocumentStatus.PROCESSED && (
                                                <button onClick={() => onUpdateDocumentStatus(doc.documentId, DocumentStatus.UPDATED)} className="text-blue-400 hover:text-blue-300 text-[10px] uppercase tracking-widest font-bold">Actualizar</button>
                                            )}
                                            {isEditor && (
                                                <button onClick={() => onUpdateDocumentStatus(doc.documentId, DocumentStatus.ARCHIVED)} className="text-slate-500 hover:text-red-400 text-[10px] uppercase tracking-widest font-bold transition-colors">Archivar</button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                         {visibleDocuments.length === 0 && (
                                <div className="p-12 text-center text-slate-500 font-mono text-xs">NO DOCUMENTS INDEXED.</div>
                            )}
                    </div>
                </div>
            )}
            
            {activeTab === 'integrations' && (
                 <div className="cyber-panel p-6">
                    <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-6">Conexiones Externas</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-black/30 border border-white/10 p-4 rounded flex flex-col justify-between h-32">
                             <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="bg-white/10 p-2 rounded">
                                        <svg className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="none"><path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z" fill="currentColor"/></svg>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-white text-sm">Google Analytics</h3>
                                        <p className="text-[10px] text-slate-500 font-mono uppercase">Data Stream Source</p>
                                    </div>
                                </div>
                                {isGaConnected && <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_5px_#10b981]"></span>}
                            </div>
                            {isGaConnected ? (
                                <div className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                                     LINKED_OK
                                </div>
                            ) : (
                                <button onClick={onConnectGoogleAnalytics} disabled={!isEditor} className="cyber-button-secondary text-[10px] py-1.5 w-full">
                                    Conectar Fuente
                                </button>
                            )}
                        </div>

                         <div className="bg-black/30 border border-white/10 p-4 rounded flex flex-col justify-between h-32">
                             <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="bg-white/10 p-2 rounded">
                                        <svg className="h-6 w-6 text-blue-400" fill="currentColor" viewBox="0 0 24 24"><path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 002 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2zm-7 5h5v5h-5v-5z"/></svg>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-white text-sm">Google Calendar</h3>
                                        <p className="text-[10px] text-slate-500 font-mono uppercase">Event Sync</p>
                                    </div>
                                </div>
                                {isGcalConnected && <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_5px_#10b981]"></span>}
                            </div>
                            {isGcalConnected ? (
                                <div className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                                     LINKED_OK
                                </div>
                            ) : (
                                <button onClick={onConnectGoogleCalendar} disabled={!isEditor} className="cyber-button-secondary text-[10px] py-1.5 w-full">
                                    Conectar Fuente
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyCompany;
