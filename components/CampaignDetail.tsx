
import React, { useState, useMemo, useEffect, useRef } from 'react';
// Fix: Removed TaskCategory as it is not defined in types.ts
import { Campaign, CampaignStatus, WeeklyGrid, DailyPost, TaskStatus, Task, TaskOrigin, GoogleAnalyticsConfig, User, CampaignAnalytics, WeeklyGridStatus, AccessRole, CampaignMetrics } from '../types';
import StarRating from './StarRating';
import MarkdownRenderer from './MarkdownRenderer';
import AnalyticsDashboard from './AnalyticsDashboard';
import * as analyticsService from '../services/analyticsService';
import * as gridService from '../services/gridService';
import * as toolsService from '../services/toolsService';
import * as campaignService from '../services/campaignService';
import CampaignSettingsModal from './CampaignSettingsModal';
import CampaignMetricsForm from './CampaignMetricsForm';

interface CampaignDetailProps {
  campaign: Campaign;
  user: User;
  onUpdateStatus: (campaignDocumentId: string, status: CampaignStatus, modificationNote?: string) => void;
  onBack: () => void;
  onRateCampaign: (campaignDocumentId: string, rating: number) => void;
  onSaveGaConfiguration: (campaignDocumentId: string, config: Omit<GoogleAnalyticsConfig, 'isLinked'>) => void;
}

const statusColors: { [key in CampaignStatus]: string } = {
  [CampaignStatus.CREATED]: 'bg-blue-900/20 text-blue-400 border border-blue-500/30',
  [CampaignStatus.REQUEST_CHANGES]: 'bg-pink-900/20 text-pink-400 border border-pink-500/30',
  [CampaignStatus.APPROVED]: 'bg-emerald-900/20 text-emerald-400 border border-emerald-500/30',
  [CampaignStatus.IN_PROGRESS]: 'bg-yellow-900/20 text-yellow-400 border border-yellow-500/30',
  [CampaignStatus.FINISHED]: 'bg-slate-800 text-slate-400 border border-slate-600',
  [CampaignStatus.CANCELED]: 'bg-red-900/20 text-red-400 border border-red-500/30',
};

const DetailItem: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
    <div>
        <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">{label}</h4>
        <div className="mt-1 text-sm text-slate-200 break-words">{value}</div>
    </div>
);

const PostDetailModal: React.FC<{
    post: DailyPost;
    onClose: () => void;
    onPostUpdate: (updatedPost: DailyPost) => void;
    readOnly?: boolean;
}> = ({ post, onClose, onPostUpdate, readOnly = false }) => {
    // Original post data for resetting
    const originalPost = useRef(post);

    // State for dynamic content
    const [postText, setPostText] = useState(post.message);
    const [imageUrl, setImageUrl] = useState(post.imageUrl);
    const [videoUrl, setVideoUrl] = useState(post.videoUrl);
    const [videoThumbnailUrl, setVideoThumbnailUrl] = useState(post.videoThumbnailUrl);

    // State for UI control
    const [isCopied, setIsCopied] = useState(false);
    const [isLoadingTool, setIsLoadingTool] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [toolFeedback, setToolFeedback] = useState<string | null>(null);
    const [selectedLanguage, setSelectedLanguage] = useState(post.message_language || 'es-ES');

    // Reset state if a new post is opened in the modal
    useEffect(() => {
        originalPost.current = post;
        setPostText(post.message);
        setImageUrl(post.imageUrl);
        setVideoUrl(post.videoUrl);
        setVideoThumbnailUrl(post.videoThumbnailUrl);
        setIsEditing(false);
        setIsLoadingTool(false);
        setToolFeedback(null);
        setSelectedLanguage(post.message_language || 'es-ES');
    }, [post]);

    const languageOptions: {
        label: string;
        code?: string;
        variants?: { code: string; label: string }[];
    }[] = [
        {
            label: 'Español',
            variants: [
                { code: 'es-ES', label: 'España' }, { code: 'es-AR', label: 'Argentina' },
                { code: 'es-BO', label: 'Bolivia' }, { code: 'es-CL', label: 'Chile' },
                { code: 'es-CO', label: 'Colombia' }, { code: 'es-CR', label: 'Costa Rica' },
                { code: 'es-DO', label: 'Rep. Dominicana' }, { code: 'es-EC', label: 'Ecuador' },
                { code: 'es-SV', label: 'El Salvador' }, { code: 'es-GT', label: 'Guatemala' },
                { code: 'es-HN', label: 'Honduras' }, { code: 'es-MX', label: 'México' },
                { code: 'es-NI', label: 'Nicaragua' }, { code: 'es-PA', label: 'Panamá' },
                { code: 'es-PY', label: 'Paraguay' }, { code: 'es-PE', label: 'Perú' },
                { code: 'es-PR', label: 'Puerto Rico' }, { code: 'es-UY', label: 'Uruguay' },
                { code: 'es-VE', label: 'Venezuela' }, { code: 'es-US', label: 'Estados Unidos' },
            ],
        },
        {
            label: 'English',
            variants: [
                { code: 'en-US', label: 'United States' }, { code: 'en-GB', label: 'United Kingdom' },
                { code: 'en-AU', label: 'Australia' }, { code: 'en-CA', label: 'Canada' },
                { code: 'en-IN', label: 'India' },
            ],
        },
        {
            label: 'Português',
            variants: [
                { code: 'pt-BR', label: 'Brasil' }, { code: 'pt-PT', label: 'Portugal' },
            ],
        },
        { label: 'Français', code: 'fr' }, { label: 'Deutsch', code: 'de' },
        { label: 'Italiano', code: 'it' }, { label: '日本語', code: 'ja' },
        { label: '中文 (简体)', code: 'zh-CN' }, { label: 'Русский', code: 'ru' },
        { label: 'العربية', code: 'ar' },
    ];


    const handleCopyText = () => {
        if (isEditing) return;
        navigator.clipboard.writeText(postText).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
            alert("No se pudo copiar el texto. Asegúrate de estar en un contexto seguro (https).");
        });
    };

    const handleDownloadMedia = (url?: string) => {
        if (!url) return;
        window.open(url, '_blank', 'noopener,noreferrer');
    };
    
    const handleSaveEdit = async () => {
        if (postText === originalPost.current.message) {
            setIsEditing(false);
            return;
        }
        setIsLoadingTool(true);
        setToolFeedback('Guardando cambios...');
        try {
            const updatedPost = await gridService.updatePostMessage(post.documentId, postText, post.message_language);
            onPostUpdate(updatedPost); // Propagate change up
            originalPost.current = updatedPost; // Update original ref for "Restore"
            alert('Cambios guardados exitosamente.');
        } catch (error) {
            alert(`Error al guardar: ${(error as Error).message}`);
        } finally {
            setIsLoadingTool(false);
            setToolFeedback(null);
            setIsEditing(false);
        }
    };


    const handleToolAction = async (action: () => Promise<any>, feedback: string) => {
        setIsLoadingTool(true);
        setToolFeedback(feedback);
        try {
            await action();
        } catch (error) {
            alert(`Error al usar la herramienta: ${(error as Error).message}`);
        } finally {
            setIsLoadingTool(false);
            setToolFeedback(null);
        }
    };
    
    const handleRegenerate = (instruction: 'more_formal' | 'with_emojis' | 'shorter') => handleToolAction(async () => {
        const newText = await toolsService.regeneratePostText(post.id, postText, instruction);
        setPostText(newText);
    }, `Regenerando texto...`);

    const handleTranslate = (langCode: string) => {
        let langLabel = langCode;
        for (const lang of languageOptions) {
            if (lang.code === langCode) {
                langLabel = lang.label;
                break;
            }
            if (lang.variants) {
                const variant = lang.variants.find(v => v.code === langCode);
                if (variant) {
                    langLabel = `${lang.label} (${variant.label})`;
                    break;
                }
            }
        }
        handleToolAction(async () => {
            const translatedText = await toolsService.translatePostText(postText, langCode);
            setPostText(translatedText);
            const updatedPost = await gridService.updatePostMessage(post.documentId, translatedText, langCode);
            onPostUpdate(updatedPost);
            originalPost.current = updatedPost;
        }, `Traduciendo a ${langLabel}...`);
    };
    
    const handleRequestVariant = (mediaType: 'image' | 'video') => handleToolAction(async () => {
        const newUrl = await toolsService.requestMediaVariant(post.id, mediaType);
        if (mediaType === 'image') setImageUrl(newUrl);
        if (mediaType === 'video') setVideoUrl(newUrl);
    }, `Generando nueva variante de ${mediaType}...`);

    const handleReset = () => {
        setPostText(originalPost.current.message);
        setImageUrl(originalPost.current.imageUrl);
        setVideoUrl(originalPost.current.videoUrl);
        alert("Contenido original restaurado.");
    };

    const hasBeenChanged = postText !== originalPost.current.message || imageUrl !== originalPost.current.imageUrl || videoUrl !== originalPost.current.videoUrl;
    const hasImage = !!imageUrl;
    const hasVideo = !!(videoUrl || videoThumbnailUrl);
    const hasMedia = hasImage || hasVideo;

    const MagicWandIcon = () => (
        <svg className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m1-12l1.414-1.414M11 2.586 21.414 13 18.586 15.828 8.172 5.414 5.343 8.242l2.829 2.829m0 0L11 14m-2.828-2.829 2.828 2.829" />
        </svg>
    );

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[100] animate-fade-in-up p-4" style={{ animationDuration: '0.2s' }}>
            <div className="cyber-panel w-full max-w-4xl h-full max-h-[90vh] flex flex-col m-4 relative">
                {isLoadingTool && (
                    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20 rounded-lg backdrop-blur-sm">
                        <svg className="animate-spin h-8 w-8 text-emerald-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        <p className="mt-3 text-emerald-400 font-mono text-sm uppercase tracking-widest">{toolFeedback || 'Procesando...'}</p>
                    </div>
                )}
                <button onClick={onClose} className="absolute top-3 right-3 text-slate-400 hover:text-white z-10 transition-colors">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                <div className="p-5 flex-shrink-0 border-b border-white/10 bg-white/[0.02] rounded-t-lg">
                     <div className="flex justify-between items-start">
                        <h2 className="text-xl font-bold text-white font-display uppercase tracking-wider">Centro de Contenido</h2>
                        <span className="px-3 py-1 text-xs font-bold bg-white/10 text-white rounded-sm border border-white/20 font-mono">{post.channel}</span>
                    </div>
                </div>

                <div className={`p-6 flex-grow overflow-y-auto grid grid-cols-1 ${hasMedia ? 'md:grid-cols-2' : ''} gap-6 custom-scrollbar`}>
                    {/* Media Column */}
                    {hasMedia && (
                         <div className="space-y-4 flex flex-col">
                            {hasImage && (
                                <div className={`rounded-lg overflow-hidden relative group border border-white/10 ${hasVideo ? 'flex-1 min-h-0' : ''}`}>
                                    <img src={imageUrl} alt={`Visual para post`} className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => handleDownloadMedia(imageUrl)} className="flex items-center space-x-2 px-4 py-2 text-xs font-bold uppercase tracking-widest text-black bg-emerald-500 hover:bg-emerald-400 rounded-sm transition-colors">
                                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                            <span>Descargar</span>
                                        </button>
                                    </div>
                                </div>
                            )}
                             {hasVideo && (
                                <div className={`rounded-lg overflow-hidden bg-black border border-white/10 ${hasImage ? 'flex-1 min-h-0' : ''}`}>
                                     {videoUrl ? (
                                        <video src={videoUrl} poster={videoThumbnailUrl} controls className="w-full h-full object-contain" />
                                    ) : (
                                        <img src={videoThumbnailUrl} alt="Video thumbnail" className="w-full h-full object-cover" />
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                    {/* Text and Tools Column */}
                     <div className="flex flex-col space-y-4">
                         <div
                            onClick={handleCopyText}
                            className={`bg-black/30 border border-white/10 p-4 rounded-lg relative flex-grow flex flex-col ${isEditing ? '' : 'cursor-pointer hover:border-emerald-500/30 transition-colors'}`}
                            title={isEditing ? '' : "Haz clic para copiar"}
                        >
                            <textarea
                                value={postText}
                                onChange={(e) => setPostText(e.target.value)}
                                readOnly={!isEditing}
                                className={`w-full h-full flex-grow bg-transparent text-slate-300 whitespace-pre-wrap focus:outline-none resize-none min-h-[300px] font-mono text-sm ${isEditing ? '' : 'cursor-pointer'}`}
                             />
                            {isCopied && (
                                <div className="absolute top-2 right-2 text-xs bg-emerald-500 text-black font-bold px-3 py-1 rounded-sm animate-fade-in-up" style={{ animationDuration: '0.3s'}}>
                                    ¡COPIADO!
                                </div>
                            )}
                        </div>
                        <p className="text-xs text-slate-500 text-center -mt-2 font-mono">Haz clic en el texto para copiar al portapapeles.</p>
                        
                        {!readOnly && (
                            <div className="p-4 border border-white/10 rounded-lg bg-white/[0.02] space-y-3">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Herramientas AI</h3>
                                    <button
                                        onClick={() => isEditing ? handleSaveEdit() : setIsEditing(true)}
                                        className={`px-3 py-1 text-xs font-bold uppercase tracking-widest rounded-sm transition-colors ${isEditing ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50 hover:bg-blue-500/30' : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'}`}
                                    >
                                        {isEditing ? 'Guardar' : 'Editar'}
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-2 text-sm">
                                    <div className="relative group">
                                        <button
                                            disabled
                                            className="flex items-center bg-gradient-to-r from-purple-600 to-blue-600 text-white px-3 py-1.5 rounded-sm text-xs font-bold uppercase tracking-wide hover:shadow-[0_0_15px_rgba(147,51,234,0.3)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <MagicWandIcon />
                                            <span>Regenerar</span>
                                        </button>
                                        <div className="absolute bottom-full mb-1 w-full bg-slate-800 border border-white/10 rounded-sm shadow-xl hidden group-hover:block z-10 overflow-hidden">
                                            <button onClick={() => handleRegenerate('more_formal')} className="block w-full text-left px-3 py-2 hover:bg-slate-700 text-xs text-slate-300">Más Formal</button>
                                            <button onClick={() => handleRegenerate('with_emojis')} className="block w-full text-left px-3 py-2 hover:bg-slate-700 text-xs text-slate-300">Con Emojis</button>
                                            <button onClick={() => handleRegenerate('shorter')} className="block w-full text-left px-3 py-2 hover:bg-slate-700 text-xs text-slate-300">Más Corto</button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleTranslate(selectedLanguage)}
                                            className="flex items-center bg-gradient-to-r from-purple-600 to-blue-600 text-white px-3 py-1.5 rounded-sm text-xs font-bold uppercase tracking-wide hover:shadow-[0_0_15px_rgba(147,51,234,0.3)] transition-all"
                                        >
                                            <MagicWandIcon />
                                            <span>Traducir</span>
                                        </button>
                                        <select
                                            value={selectedLanguage}
                                            onChange={(e) => setSelectedLanguage(e.target.value)}
                                            className="bg-slate-800 border border-white/10 text-white rounded-sm px-2 py-1.5 text-xs focus:outline-none focus:border-emerald-500 cursor-pointer"
                                            aria-label="Seleccionar idioma para traducir"
                                        >
                                            {languageOptions.map(lang => {
                                                if (lang.variants) {
                                                    return (
                                                        <optgroup key={lang.label} label={lang.label}>
                                                            {lang.variants.map(variant => (
                                                                <option key={variant.code} value={variant.code}>
                                                                    {variant.label}
                                                                </option>
                                                            ))}
                                                        </optgroup>
                                                    );
                                                } else {
                                                    return (
                                                        <option key={lang.code} value={lang.code!}>
                                                            {lang.label}
                                                        </option>
                                                    );
                                                }
                                            })}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        )}

                    </div>
                </div>
                <div className="p-5 flex-shrink-0 flex justify-between items-center border-t border-white/10 bg-white/[0.02] rounded-b-lg">
                     {!readOnly && (
                        <button
                            onClick={handleReset}
                            disabled={!hasBeenChanged}
                            className="flex items-center space-x-2 px-4 py-2 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-white bg-transparent hover:bg-white/5 rounded-sm border border-white/10 hover:border-white/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 9a9 9 0 0114.65-5.32L20 8" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 15a9 9 0 01-14.65 5.32L4 16" /></svg>
                            <span>Restaurar</span>
                        </button>
                     )}
                    <button onClick={onClose} className="cyber-button px-6 py-2 text-xs">Cerrar</button>
                </div>
            </div>
        </div>
    );
};

const ModifyModal: React.FC<{
    campaign: Campaign;
    onClose: () => void;
    onSubmit: (note: string) => void;
}> = ({ campaign, onClose, onSubmit }) => {
    const [modificationNote, setModificationNote] = useState('');

    const handleSubmit = () => {
        onSubmit(modificationNote);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[210] animate-fade-in-up">
            <div className="cyber-panel p-6 max-w-2xl w-full m-4">
                <h2 className="text-xl font-bold text-white mb-4 font-display uppercase tracking-wider">Solicitar Modificación</h2>
                
                <div className="bg-black/30 p-4 rounded border border-white/5 mb-4 max-h-48 overflow-y-auto">
                    <h3 className="font-bold text-slate-400 text-xs uppercase tracking-widest mb-2">Resumen de la Campaña</h3>
                    <p className="text-sm text-slate-300 mb-2 whitespace-pre-wrap"><strong className="text-white">Descripción:</strong> {campaign.description}</p>
                    <p className="text-sm text-slate-300 whitespace-pre-wrap"><strong className="text-white">Objetivos:</strong> {campaign.keyObjectives}</p>
                </div>

                <p className="text-slate-300 text-sm mb-3">Describe los cambios que te gustaría ver. Nuestros agentes de IA usarán tus comentarios para generar una nueva propuesta.</p>
                <textarea
                    value={modificationNote}
                    onChange={(e) => setModificationNote(e.target.value)}
                    rows={5}
                    className="cyber-input w-full p-3"
                    placeholder="Ej: 'Quisiera un tono más informal para las publicaciones de Instagram' o 'Enfocar la semana 2 en el beneficio X del producto'..."
                ></textarea>
                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="cyber-button-secondary px-4 py-2 text-xs">Cancelar</button>
                    <button onClick={handleSubmit} className="cyber-button px-4 py-2 text-xs">Enviar Solicitud</button>
                </div>
            </div>
        </div>
    );
};

const ProposalReader: React.FC<{
  campaign: Campaign;
  user: User;
  onClose: () => void;
  onUpdateStatus: (campaignDocumentId: string, status: CampaignStatus, modificationNote?: string) => void;
  onBack: () => void;
  readOnly?: boolean;
}> = ({ campaign, user, onClose, onUpdateStatus, onBack, readOnly = false }) => {
    const [isModifyModalOpen, setIsModifyModalOpen] = useState(false);

    const handlePrint = () => window.print();

    const handleDownloadMd = () => {
        const blob = new Blob([campaign.proposalMarkdown], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `propuesta_${campaign.name.replace(/\s+/g, '_')}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };
    
    const handleEmail = () => {
        alert(`La propuesta ha sido enviada a su correo: ${user.email}`);
    };

    const handleApprove = () => {
        alert("Propuesta aprobada. ¡La campaña está ahora en progreso!");
        onUpdateStatus(campaign.documentId, CampaignStatus.IN_PROGRESS);
        onBack();
    };

    const handleModificationSubmit = (note: string) => {
        onUpdateStatus(campaign.documentId, CampaignStatus.REQUEST_CHANGES, note);
        alert("Solicitud de modificación enviada. Nuestros agentes revisarán tus comentarios.");
        setIsModifyModalOpen(false);
        onClose();
    };
    
    const handleCancel = () => {
        if (window.confirm("¿Estás seguro de que quieres cancelar esta propuesta? Esta acción no se puede deshacer.")) {
            alert("Propuesta cancelada.");
            onUpdateStatus(campaign.documentId, CampaignStatus.CANCELED);
            onBack();
        }
    };
    
    const isActionable = (campaign.status === CampaignStatus.CREATED || campaign.status === CampaignStatus.REQUEST_CHANGES) && !readOnly;

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[200] animate-fade-in-up p-4" style={{ animationDuration: '0.2s' }}>
             <div className="cyber-panel w-full max-w-4xl h-full max-h-[calc(100vh-6rem)] flex flex-col">
                {/* Header/Toolbar */}
                <div className="flex-shrink-0 p-4 flex items-center justify-between border-b border-white/10 bg-white/[0.02] rounded-t-lg">
                    <h2 className="text-lg font-bold text-white font-display uppercase tracking-wider">Propuesta de Campaña</h2>
                    <div className="flex items-center">
                        <button onClick={handlePrint} title="Imprimir" className="p-2 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-colors"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg></button>
                        <button onClick={handleDownloadMd} title="Descargar Markdown" className="p-2 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-colors"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg></button>
                        <button disabled title="Descargar PDF (Próximamente)" className="p-2 rounded-md text-slate-600 disabled:cursor-not-allowed"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg></button>
                        <button onClick={handleEmail} title="Enviar por Email" className="p-2 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-colors"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg></button>
                        <div className="h-6 w-px bg-white/10 mx-2"></div>
                        <button onClick={onClose} title="Cerrar" className="p-2 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-colors"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
                    </div>
                </div>
                {/* Content */}
                <div className="flex-grow p-6 overflow-y-auto custom-scrollbar">
                    <MarkdownRenderer content={campaign.proposalMarkdown} />
                </div>
                {/* Footer/Actions */}
                <div className="flex-shrink-0 p-4 flex justify-end items-center border-t border-white/10 bg-white/[0.02] rounded-b-lg">
                    <div className="flex items-center space-x-3">
                        {isActionable && (
                            <>
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mr-2">Acciones:</span>
                                <div className="flex items-center space-x-3">
                                    <button onClick={handleApprove} className="flex items-center space-x-2 px-4 py-2 text-xs font-bold text-black bg-emerald-500 hover:bg-emerald-400 rounded-sm uppercase tracking-widest transition-colors shadow-[0_0_10px_rgba(16,185,129,0.3)]">
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                                        <span>Aprobar</span>
                                    </button>
                                    <button onClick={() => setIsModifyModalOpen(true)} disabled={campaign.status === CampaignStatus.REQUEST_CHANGES} className="flex items-center space-x-2 px-4 py-2 text-xs font-bold text-yellow-400 border border-yellow-500/50 hover:bg-yellow-500/10 rounded-sm uppercase tracking-widest transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L16.732 3.732z" /></svg>
                                        <span>Modificar</span>
                                    </button>
                                    <button onClick={handleCancel} className="flex items-center space-x-2 px-4 py-2 text-xs font-bold text-red-400 border border-red-500/50 hover:bg-red-500/10 rounded-sm uppercase tracking-widest transition-colors">
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                        <span>Cancelar</span>
                                    </button>
                                </div>
                                <div className="border-l h-6 border-white/10 mx-2"></div>
                            </>
                        )}
                        <button onClick={onClose} className="cyber-button-secondary px-4 py-2 text-xs">Cerrar</button>
                    </div>
                </div>
            </div>
            {isModifyModalOpen && <ModifyModal campaign={campaign} onClose={() => setIsModifyModalOpen(false)} onSubmit={handleModificationSubmit}/>}
        </div>
    );
};

const gridStatusDisplay: { [key in WeeklyGridStatus]: { text: string; bg: string; dot: string; label: string } } = {
  [WeeklyGridStatus.PENDING]: { text: 'text-yellow-300', bg: 'bg-yellow-900/20', dot: 'bg-yellow-400', label: 'Pendiente' },
  [WeeklyGridStatus.APPROVED]: { text: 'text-blue-300', bg: 'bg-blue-900/20', dot: 'bg-blue-400', label: 'Aprobada' },
  [WeeklyGridStatus.IN_PROGRESS]: { text: 'text-emerald-300', bg: 'bg-emerald-900/20', dot: 'bg-emerald-400', label: 'En Progreso' },
  [WeeklyGridStatus.COMPLETED]: { text: 'text-slate-300', bg: 'bg-slate-800/50', dot: 'bg-slate-400', label: 'Completada' },
};

const GridStatusBadge: React.FC<{ status: WeeklyGridStatus }> = ({ status }) => {
    const display = gridStatusDisplay[status] || gridStatusDisplay[WeeklyGridStatus.PENDING];
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-sm text-[10px] uppercase font-bold tracking-wider ${display.bg} ${display.text} border border-white/5`}>
            <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${display.dot} shadow-[0_0_5px_currentColor]`}></span>
            {display.label}
        </span>
    );
};


const CampaignDetail: React.FC<CampaignDetailProps> = ({ campaign, user, onUpdateStatus, onBack, onRateCampaign, onSaveGaConfiguration }) => {
    const [activeDetailTab, setActiveDetailTab] = useState<'summary' | 'grid' | 'analytics' | 'metrics'>('summary');
    const [isProposalReaderOpen, setIsProposalReaderOpen] = useState(false);
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
    const [selectedPost, setSelectedPost] = useState<DailyPost | null>(null);
    const [selectedGridId, setSelectedGridId] = useState<string | null>(null);
    
    const [weeklyGrids, setWeeklyGrids] = useState<WeeklyGrid[]>([]);
    const [isLoadingGrids, setIsLoadingGrids] = useState(true);

    const [isAnalyticsLoading, setIsAnalyticsLoading] = useState(false);
    const [analyticsData, setAnalyticsData] = useState<CampaignAnalytics | null | undefined>(undefined); // undefined: not loaded, null: error/no data
    const [campaignState, setCampaignState] = useState<Campaign>(campaign);

    // Robust Editor Check: Handles both 'Editor' (TypeScript enum) and 'editor' (raw Strapi string)
    const isEditor = campaign.userRole === AccessRole.EDITOR || (campaign.userRole as string)?.toLowerCase() === 'editor';

    // Default metrics if none exist
    const defaultMetrics: CampaignMetrics = {
        activeUsers: 10000,
        historicalCtr: 2.5,
        bounceRate: 45,
        retentionRate: 20,
        conversionRate: 1.5,
        averageTicket: 50,
        contentQualityMin: 5,
        contentQualityMax: 9,
        feedCompetition: 2,
        seasonalityFactor: 1.0,
        influencerImpact: 1.0
    };

    useEffect(() => {
        setCampaignState(campaign);
    }, [campaign]);

     useEffect(() => {
        const fetchAnalyticsReportData = async () => {
            if (activeDetailTab !== 'analytics' || !user.isGaConnected || !user.activeCompanyDocumentId || !campaign.googleAnalytics.isLinked || !campaign.googleAnalytics.propertyId) {
                return;
            }
            setIsAnalyticsLoading(true);
            try {
                const data = await analyticsService.getAnalyticsData(
                    user.activeCompanyDocumentId,
                    campaign.googleAnalytics.propertyId,
                    campaign.startDate,
                    campaign.endDate
                );
                setAnalyticsData(data);
            } catch (error) {
                console.error("Failed to fetch analytics data", error);
                setAnalyticsData(null);
            }
            setIsAnalyticsLoading(false);
        };

        fetchAnalyticsReportData();
    }, [activeDetailTab, user.isGaConnected, user.activeCompanyDocumentId, campaign.googleAnalytics, campaign.startDate, campaign.endDate]);
    
     useEffect(() => {
        const fetchGrids = async () => {
            setIsLoadingGrids(true);
            try {
                const grids = await gridService.getGridsForCampaign(campaign.documentId);
                setWeeklyGrids(grids);
            } catch (error) {
                console.error("Failed to fetch weekly grids", error);
                setWeeklyGrids([]); // Set to empty on error
            } finally {
                setIsLoadingGrids(false);
            }
        };

        if (campaign.documentId) {
            fetchGrids();
        }
    }, [campaign.documentId]);

    useEffect(() => {
        // Select the first grid by default when grids are loaded or if the selected one disappears
        if (weeklyGrids.length > 0 && !weeklyGrids.some(g => g.id === selectedGridId)) {
            setSelectedGridId(weeklyGrids[0].id);
        }
    }, [weeklyGrids, selectedGridId]);

    const handleOpenPostModal = (post: DailyPost) => {
        setSelectedPost(post);
    };

    const handleClosePostModal = () => {
        setSelectedPost(null);
    };
    
    const handlePostUpdate = (updatedPost: DailyPost) => {
        setWeeklyGrids(prevGrids => {
            return prevGrids.map(grid => {
                const postIndex = grid.posts.findIndex(p => p.id === updatedPost.id);
                if (postIndex > -1) {
                    const newPosts = [...grid.posts];
                    newPosts[postIndex] = updatedPost;
                    return { ...grid, posts: newPosts };
                }
                return grid;
            });
        });

        // Also update the selectedPost state if it's the one being edited, to refresh the modal
        setSelectedPost(prevSelected => prevSelected && prevSelected.id === updatedPost.id ? updatedPost : prevSelected);
    };

    const handleUpdateMetrics = async (updatedMetrics: CampaignMetrics) => {
        try {
            const updatedCampaign = await campaignService.updateCampaignMetrics(campaign.documentId, updatedMetrics);
            setCampaignState(updatedCampaign);
            alert("Métricas actualizadas correctamente.");
        } catch (error) {
            console.error("Failed to update metrics", error);
            alert("Error al actualizar las métricas.");
        }
    };


    const InfoCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
        <div className="bg-black/30 p-4 rounded border border-white/5 hover:border-emerald-500/20 transition-colors h-full">
            <h3 className="font-bold text-slate-400 text-xs uppercase tracking-widest mb-3">{title}</h3>
            <div className="text-slate-300 text-sm leading-relaxed">{children}</div>
        </div>
    );
    
    const TabButton: React.FC<{label: string, icon: React.ReactNode, isActive: boolean, onClick: () => void}> = ({ label, icon, isActive, onClick }) => (
        <button
            onClick={onClick}
            className={`flex items-center space-x-2 py-3 px-4 border-b-2 text-xs font-bold uppercase tracking-widest transition-all ${
            isActive
                ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
                : 'border-transparent text-slate-500 hover:text-white hover:bg-white/5'
            }`}
        >
            {icon}
            <span>{label}</span>
        </button>
    );

    const renderAnalyticsContent = () => {
        if (isAnalyticsLoading) {
            return (
                <div className="text-center p-12">
                    <p className="text-emerald-500 font-mono text-xs animate-pulse">PROCESSING_ANALYTICS_STREAM...</p>
                </div>
            );
        }

        if (!campaign.googleAnalytics.isLinked) {
            return (
                <div className="text-center p-12 bg-black/30 rounded-lg border border-dashed border-white/10">
                    <div className="mx-auto h-16 w-16 text-slate-700 mb-4">
                        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <h3 className="text-lg font-bold text-white uppercase tracking-widest mb-2">No Data Stream</h3>
                    <p className="text-xs font-mono text-slate-500 max-w-md mx-auto mb-6">Esta campaña no está vinculada a un flujo de datos de Google Analytics. Conecta una propiedad para visualizar telemetría en tiempo real.</p>
                    {isEditor && (
                        <button
                            onClick={() => setIsSettingsModalOpen(true)}
                            className="cyber-button px-6 py-3 text-xs"
                        >
                            Configurar Vinculación
                        </button>
                    )}
                </div>
            );
        }

        if (analyticsData) {
            return <AnalyticsDashboard analyticsData={analyticsData} />;
        }

        if (analyticsData === null) {
             return (
                <div className="text-center p-12 bg-red-900/10 rounded-lg border border-red-500/30">
                    <h3 className="text-lg font-bold text-red-400 uppercase tracking-widest">Connection Error</h3>
                    <p className="text-xs font-mono text-slate-400 max-w-lg mx-auto mt-2">Fallo en la recuperación de datos. Verifique la configuración de la propiedad o la conexión de red.</p>
                </div>
            );
        }
        
        return null;
    };

    return (
        <div className="animate-fade-in-up pb-10">
            <button onClick={onBack} className="flex items-center text-xs font-bold text-slate-500 hover:text-white mb-4 uppercase tracking-widest transition-colors group">
                <svg className="h-4 w-4 mr-1 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                Volver al Centro de Mando
            </button>
            
            <div className="cyber-panel overflow-hidden">
                {/* Header */}
                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                        <div className="md:col-span-4 lg:col-span-3">
                            <div className="aspect-video rounded-lg overflow-hidden border border-white/10 relative group">
                                <img src={campaign.campaignImage} alt={campaign.name} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-60"></div>
                                <div className="absolute bottom-3 left-3">
                                    <div className={`inline-flex px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wider border ${statusColors[campaign.status]}`}>
                                        {campaign.status}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="md:col-span-8 lg:col-span-9 flex flex-col justify-between">
                             <div>
                                 <div className="flex justify-between items-start">
                                    <div>
                                        <h1 className="text-3xl font-display font-bold text-white uppercase tracking-wide mb-1">{campaign.name}</h1>
                                        <p className="text-xs font-mono text-emerald-400 uppercase tracking-widest mb-3">{campaign.startDate} <span className="text-slate-600 mx-2">//</span> {campaign.endDate}</p>
                                    </div>
                                    <div className="flex flex-col items-end">
                                        <span className={`text-[10px] px-2 py-0.5 font-mono uppercase tracking-widest border rounded-sm ${isEditor ? 'border-emerald-500/50 text-emerald-400 bg-emerald-500/10' : 'border-yellow-500/50 text-yellow-400 bg-yellow-500/10'}`}>
                                            Role: {campaign.userRole}
                                        </span>
                                    </div>
                                 </div>
                                 
                                 <div className="flex items-center gap-4 mb-4">
                                     <StarRating rating={campaign.rating} onRatingChange={(rating) => isEditor && onRateCampaign(campaign.documentId, rating)} readOnly={!isEditor} />
                                     <div className="h-4 w-px bg-white/10"></div>
                                     <div className="flex flex-wrap gap-2">
                                        {campaign.recommendedHashtags.map(tag => (
                                            <span key={tag} className="text-[10px] text-slate-400 font-mono">#{tag.replace('#','')}</span>
                                        ))}
                                    </div>
                                 </div>
                             </div>
                             
                             <div className="flex gap-3 mt-4 pt-4 border-t border-white/5">
                                <button
                                    onClick={() => setIsProposalReaderOpen(true)}
                                    className="cyber-button-secondary px-4 py-2 text-xs flex items-center space-x-2"
                                >
                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                    <span>Ver Propuesta</span>
                                </button>
                                {isEditor && (
                                    <button
                                        onClick={() => setIsSettingsModalOpen(true)}
                                        className="cyber-button px-4 py-2 text-xs flex items-center space-x-2"
                                    >
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066 2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                        <span>Configurar</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* Tabs */}
                <div className="border-b border-white/10 bg-white/[0.02]">
                    <nav className="-mb-px flex space-x-1 px-4 overflow-x-auto">
                        <TabButton label="Resumen" icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>} isActive={activeDetailTab === 'summary'} onClick={() => setActiveDetailTab('summary')} />
                        <TabButton label="Grid de Contenidos" icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>} isActive={activeDetailTab === 'grid'} onClick={() => setActiveDetailTab('grid')} />
                        <TabButton label="Data & Analytics" icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>} isActive={activeDetailTab === 'analytics'} onClick={() => setActiveDetailTab('analytics')} />
                        <TabButton label="Simulación" icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>} isActive={activeDetailTab === 'metrics'} onClick={() => setActiveDetailTab('metrics')} />
                    </nav>
                </div>
                
                {/* Tab Content */}
                <div className="p-6">
                    {activeDetailTab === 'summary' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <InfoCard title="Descripción"><MarkdownRenderer content={campaign.description}/></InfoCard>
                                <InfoCard title="Objetivos Clave"><MarkdownRenderer content={campaign.keyObjectives}/></InfoCard>
                                <InfoCard title="Plan General"><MarkdownRenderer content={campaign.generalPlan}/></InfoCard>
                            </div>
                        </div>
                    )}

                    {activeDetailTab === 'grid' && (
                        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                            {isLoadingGrids ? (
                                <div className="text-center p-12 text-emerald-500 font-mono text-xs animate-pulse">LOADING_CONTENT_GRID...</div>
                            ) : weeklyGrids.length > 0 ? (
                                <div className="flex flex-col md:flex-row gap-6 min-h-[60vh]">
                                    {/* Sidebar */}
                                    <aside className="w-full md:w-56 flex-shrink-0 bg-black/30 p-2 rounded-lg border border-white/10">
                                        <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2 mb-2 mt-1">Semanas</h4>
                                        <nav className="space-y-1">
                                            {weeklyGrids.map((grid, index) => (
                                                <button
                                                    key={grid.id}
                                                    onClick={() => setSelectedGridId(grid.id)}
                                                    className={`w-full text-left px-3 py-2.5 rounded-md transition-all duration-200 text-xs font-mono flex items-center justify-between group ${
                                                        selectedGridId === grid.id
                                                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.1)]'
                                                            : 'text-slate-400 hover:bg-white/5 hover:text-white border border-transparent'
                                                    }`}
                                                >
                                                   <span>SEMANA {index + 1}</span>
                                                   <span className={`text-[10px] font-bold ${selectedGridId === grid.id ? 'text-emerald-300' : 'text-slate-600 group-hover:text-slate-400'}`}>
                                                       {grid.posts.length}P
                                                   </span>
                                                </button>
                                            ))}
                                        </nav>
                                    </aside>

                                    {/* Main Content */}
                                    <main className="flex-1 bg-black/30 p-5 rounded-lg border border-white/10 flex flex-col">
                                        {(() => {
                                            const selectedGrid = weeklyGrids.find(g => g.id === selectedGridId);
                                            if (!selectedGrid) return <div className="flex-grow flex items-center justify-center text-slate-500 font-mono text-xs">SELECT_GRID_MODULE</div>;
                                            
                                            return (
                                                <>
                                                    {/* Top Half: Grid Details */}
                                                    <div className="flex-shrink-0 pb-5 border-b border-white/10 mb-5">
                                                        <div className="flex justify-between items-start mb-4">
                                                            <h3 className="text-lg font-bold text-white font-display uppercase tracking-wide">Detalles de la Semana</h3>
                                                            <GridStatusBadge status={selectedGrid.status} />
                                                        </div>
                                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                                                            <DetailItem label="Fechas" value={`${new Date(selectedGrid.publicationStartDate).toLocaleDateString('es-ES')} - ${new Date(selectedGrid.publicationEndDate).toLocaleDateString('es-ES')}`} />
                                                            <DetailItem label="Frecuencia" value={`${selectedGrid.publicationFrequency} posts`} />
                                                            <DetailItem label="Engagement Est." value={selectedGrid.estimatedEngagement.toLocaleString('es-ES')} />
                                                            <DetailItem label="Objetivo" value={selectedGrid.goal} />
                                                            <DetailItem label="Tono" value={selectedGrid.communicationTone} />
                                                            <DetailItem label="Formatos" value={selectedGrid.highlightFormats.join(', ')} />
                                                            <div className="col-span-2 md:col-span-3">
                                                                <DetailItem label="Hashtags" value={selectedGrid.hashtags} />
                                                            </div>
                                                            <div className="col-span-2 md:col-span-3">
                                                                <DetailItem label="Canales" value={selectedGrid.channels.join(', ')} />
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Bottom Half: Posts List */}
                                                    <div className="flex-grow flex flex-col min-h-0">
                                                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                                            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                                                            Publicaciones Programadas
                                                        </h3>
                                                        <div className="overflow-y-auto flex-grow -mx-1 px-1 custom-scrollbar">
                                                            <div className="space-y-2">
                                                                {selectedGrid.posts.map((post, index) => (
                                                                    <div 
                                                                        key={`${selectedGrid.id}-${post.id}`} 
                                                                        onClick={() => handleOpenPostModal(post)}
                                                                        className="flex items-center p-3 bg-slate-900/50 border border-white/5 hover:border-emerald-500/30 hover:bg-white/5 rounded-md cursor-pointer transition-all group"
                                                                    >
                                                                        <div className="flex-shrink-0 mr-4">
                                                                            {post.imageUrl ? (
                                                                                <img src={post.imageUrl} alt="Thumb" className="w-10 h-10 rounded-sm object-cover border border-white/10 group-hover:border-emerald-500/50 transition-colors" />
                                                                            ) : (
                                                                                <div className="w-10 h-10 rounded-sm bg-slate-800 flex items-center justify-center border border-white/10 text-slate-600">
                                                                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                        <div className="flex-grow min-w-0">
                                                                            <div className="flex justify-between mb-1">
                                                                                <span className="text-xs font-bold text-white font-mono">POST {String(index + 1).padStart(2, '0')}</span>
                                                                                <span className="text-[10px] text-slate-500 font-mono uppercase">{post.channel}</span>
                                                                            </div>
                                                                            <p className="text-xs text-slate-400 truncate font-mono">{post.message}</p>
                                                                        </div>
                                                                        <div className="ml-4 text-slate-600 group-hover:text-emerald-400 transition-colors">
                                                                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                            {selectedGrid.posts.length === 0 && <p className="text-center p-8 text-slate-500 font-mono text-xs">NO_POSTS_DETECTED</p>}
                                                        </div>
                                                    </div>
                                                </>
                                            );
                                        })()}
                                    </main>
                                </div>
                            ) : (
                                <div className="p-12 text-center bg-black/20 rounded-lg border border-dashed border-slate-700">
                                    <p className="text-slate-500 font-mono text-sm">No grids defined for this protocol.</p>
                                </div>
                            )}
                        </div>
                    )}
                    
                    {activeDetailTab === 'analytics' && (
                        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                            {renderAnalyticsContent()}
                        </div>
                    )}

                    {activeDetailTab === 'metrics' && (
                        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <CampaignMetricsForm
                                metrics={campaignState.metrics || defaultMetrics}
                                onSave={handleUpdateMetrics}
                                isReadOnly={!isEditor}
                            />
                        </div>
                    )}
                </div>
            </div>

            {isProposalReaderOpen && (
                <ProposalReader
                    campaign={campaign}
                    user={user}
                    onClose={() => setIsProposalReaderOpen(false)}
                    onUpdateStatus={onUpdateStatus}
                    onBack={onBack}
                    readOnly={!isEditor}
                />
            )}
            {selectedPost && (
                <PostDetailModal 
                    post={selectedPost} 
                    onClose={handleClosePostModal} 
                    onPostUpdate={handlePostUpdate} 
                    readOnly={!isEditor}
                />
            )}
            {isSettingsModalOpen && (
                <CampaignSettingsModal
                    isOpen={isSettingsModalOpen}
                    onClose={() => setIsSettingsModalOpen(false)}
                    campaign={campaign}
                    user={user}
                    onSaveGaConfiguration={onSaveGaConfiguration}
                />
            )}
        </div>
    );
};

export default CampaignDetail;
