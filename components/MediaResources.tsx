
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ImageAsset, VideoAsset, AudioAsset, User, Campaign } from '../types';
import * as mediaService from '../services/mediaService';

type MediaTab = 'images' | 'videos' | 'audios';

interface MediaResourcesProps {
    user: User;
    campaigns: Campaign[];
}

const ImageDetailModal: React.FC<{ image: ImageAsset; onClose: () => void; }> = ({ image, onClose }) => {
    
    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = image.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.download = image.alt.replace(/ /g, '_') + '_' + image.id + '.jpg' || 'download.jpg';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-[100] animate-fade-in-up p-4" style={{ animationDuration: '0.2s' }} onClick={onClose}>
            <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-white z-[120] transition-colors">
                <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            
            <div 
                className="cyber-panel relative w-full h-full max-w-5xl max-h-[85vh] flex flex-col overflow-hidden" 
                onClick={e => e.stopPropagation()}
            >
                {/* Image container */}
                <div className="flex-grow p-4 flex items-center justify-center min-h-0 bg-black/40">
                    <img
                        src={image.url}
                        alt={image.alt}
                        className="object-contain w-full h-full rounded-sm shadow-2xl"
                    />
                </div>
                
                {/* Footer Bar */}
                <div className="flex-shrink-0 p-4 bg-white/[0.02] border-t border-white/10 flex items-center justify-between">
                     <div>
                        <p className="text-xs font-bold text-white font-display uppercase tracking-wide mb-1">Asset ID: {image.id}</p>
                        <p className="text-[10px] text-slate-500 font-mono">{image.alt}</p>
                     </div>
                     <button
                        onClick={handleDownload}
                        className="cyber-button px-4 py-2 text-xs flex items-center gap-2"
                    >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        <span>Descargar</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

const ImageCard: React.FC<{ image: ImageAsset; campaignName: string | null; onClick: (image: ImageAsset) => void; }> = ({ image, campaignName, onClick }) => {
    const formattedDate = new Date(image.createdAt).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });

    return (
        <div className="break-inside-avoid relative group cursor-pointer mb-4" onClick={() => onClick(image)}>
            <div className="cyber-panel p-1 transition-all duration-300 group-hover:border-emerald-500/50 group-hover:shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                <img 
                    src={image.url}
                    alt={image.alt}
                    className="w-full h-auto rounded-sm"
                    style={{ minHeight: '128px' }}
                />
                <div className="absolute top-1 left-1 right-1 p-2 bg-gradient-to-b from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-t-sm">
                    <p className="text-[9px] font-mono text-emerald-400 uppercase tracking-wider mb-0.5">{campaignName || 'SIN CAMPAÑA'}</p>
                    <p className="text-[8px] text-slate-400">{formattedDate}</p>
                </div>
            </div>
        </div>
    );
};


const ImageGrid: React.FC<{ images: ImageAsset[]; onImageClick: (image: ImageAsset) => void; }> = ({ images, onImageClick }) => (
    <div className="columns-2 md:columns-4 lg:columns-5 gap-4 space-y-4">
        {images.map(image => {
            const campaignName = image.campaignName || null;
            return <ImageCard key={image.id} image={image} campaignName={campaignName} onClick={onImageClick} />
        })}
    </div>
);

const VideoGrid: React.FC<{ videos: VideoAsset[] }> = ({ videos }) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {videos.map(video => (
            <div key={video.id} className="cyber-panel p-1 group hover:border-emerald-500/50 transition-colors">
                <div className="aspect-video bg-black rounded-sm overflow-hidden relative">
                    <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors"></div>
                    <div className="absolute bottom-2 right-2 bg-black/80 text-emerald-400 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-sm border border-emerald-500/30">
                        {video.duration}
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center opacity-50 group-hover:opacity-100 transition-opacity">
                        <div className="w-10 h-10 rounded-full border border-white/30 flex items-center justify-center bg-black/50 backdrop-blur-sm group-hover:scale-110 transition-transform">
                             <svg className="h-5 w-5 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                        </div>
                    </div>
                </div>
                <div className="p-3">
                    <h4 className="text-xs font-bold text-white truncate font-display tracking-wide">{video.title}</h4>
                    <p className="text-[9px] text-slate-500 font-mono uppercase mt-1 truncate">{video.campaignName || 'Sin Asignar'}</p>
                </div>
            </div>
        ))}
    </div>
);

const AudioList: React.FC<{ audios: AudioAsset[] }> = ({ audios }) => (
     <div className="cyber-panel overflow-hidden">
        <ul className="divide-y divide-white/5">
            {audios.map(audio => (
                <li key={audio.id} className="p-3 flex items-center justify-between hover:bg-white/5 transition-colors group">
                    <div className="flex items-center min-w-0 gap-4">
                        <div className="w-8 h-8 bg-emerald-900/20 rounded-sm border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-12c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" /></svg>
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-bold text-white truncate font-display">{audio.title}</p>
                            <p className="text-[9px] text-slate-500 truncate font-mono uppercase">{audio.campaignName || 'Sin Asignar'}</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-4 flex-shrink-0">
                        <span className="text-[10px] font-mono text-slate-400">{audio.duration}</span>
                        <button className="p-1.5 rounded-full border border-slate-600 text-slate-400 hover:text-white hover:border-white hover:bg-white/10 transition-all">
                             <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20"><path d="M4.53 1.25A.75.75 0 003 1.95v16.1a.75.75 0 001.53.55l12-8.05a.75.75 0 000-1.1L4.53 1.25z" /></svg>
                        </button>
                    </div>
                </li>
            ))}
        </ul>
     </div>
);


const MediaResources: React.FC<MediaResourcesProps> = ({ user, campaigns }) => {
    const [activeTab, setActiveTab] = useState<MediaTab>('images');
    const [images, setImages] = useState<ImageAsset[]>([]);
    const [videos, setVideos] = useState<VideoAsset[]>([]);
    const [audios, setAudios] = useState<AudioAsset[]>([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedImage, setSelectedImage] = useState<ImageAsset | null>(null);
    const [campaignFilter, setCampaignFilter] = useState<string>('all');

    const loadMedia = useCallback(async (tab: MediaTab, currentPage: number, isInitialLoad: boolean) => {
        if (!user.activeCompanyDocumentId || isLoading || (!isInitialLoad && !hasMore)) {
            return;
        }

        setIsLoading(true);
        try {
            const pageSize = tab === 'images' ? 20 : 8;
            let result;

            switch (tab) {
                case 'images':
                    result = await mediaService.getImages(user.activeCompanyDocumentId, currentPage, pageSize);
                    setImages(prev => isInitialLoad ? result.assets : [...prev, ...result.assets]);
                    break;
                case 'videos':
                    result = await mediaService.getVideos(user.activeCompanyDocumentId, currentPage, pageSize);
                    setVideos(prev => isInitialLoad ? result.assets : [...prev, ...result.assets]);
                    break;
                case 'audios':
                    result = await mediaService.getAudios(user.activeCompanyDocumentId, currentPage, pageSize);
                    setAudios(prev => isInitialLoad ? result.assets : [...prev, ...result.assets]);
                    break;
            }

            if (result) {
                setHasMore(result.hasMore);
                setPage(currentPage + 1);
            }
        } catch (error) {
            console.error(`Failed to load ${tab}`, error);
        } finally {
            setIsLoading(false);
        }
    }, [user.activeCompanyDocumentId, isLoading, hasMore]);


    useEffect(() => {
        setPage(1);
        setHasMore(true);
        setImages([]);
        setVideos([]);
        setAudios([]);
        const timerId = setTimeout(() => loadMedia(activeTab, 1, true), 0);
        return () => clearTimeout(timerId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTab, user.activeCompanyDocumentId]);

    const filteredImages = useMemo(() => {
        return images.filter(image => campaignFilter === 'all' || image.campaignDocumentId === campaignFilter);
    }, [images, campaignFilter]);
    
    const filteredVideos = useMemo(() => {
        return videos.filter(video => campaignFilter === 'all' || video.campaignDocumentId === campaignFilter);
    }, [videos, campaignFilter]);

    const filteredAudios = useMemo(() => {
        return audios.filter(audio => campaignFilter === 'all' || audio.campaignDocumentId === campaignFilter);
    }, [audios, campaignFilter]);

    const handleImageClick = (image: ImageAsset) => {
        setSelectedImage(image);
    };

    const handleCloseModal = () => {
        setSelectedImage(null);
    };

    const renderContent = () => {
        if (!user.activeCompanyDocumentId) return <p className="text-slate-400 font-mono text-xs p-4">SELECT_COMPANY_FIRST</p>;
        
        const noContentMessage = (type: string) => <div className="p-12 text-center border border-white/5 rounded-lg bg-white/[0.02] text-xs font-mono text-slate-500 uppercase tracking-widest">NO {type} FOUND</div>;

        switch (activeTab) {
            case 'images':
                if (isLoading && images.length === 0) return null;
                if (images.length === 0) return noContentMessage("IMAGES");
                if (filteredImages.length === 0) return noContentMessage("FILTERED IMAGES");
                return <ImageGrid images={filteredImages} onImageClick={handleImageClick} />;
            case 'videos':
                if (isLoading && videos.length === 0) return null;
                if (videos.length === 0) return noContentMessage("VIDEOS");
                if (filteredVideos.length === 0) return noContentMessage("FILTERED VIDEOS");
                return <VideoGrid videos={filteredVideos} />;
            case 'audios':
                if (isLoading && audios.length === 0) return null;
                if (audios.length === 0) return noContentMessage("AUDIO ASSETS");
                if (filteredAudios.length === 0) return noContentMessage("FILTERED AUDIO");
                return <AudioList audios={filteredAudios} />;
            default:
                return null;
        }
    };
    
    const TabButton: React.FC<{ tabName: MediaTab, label: string }> = ({ tabName, label }) => (
        <button
            onClick={() => setActiveTab(tabName)}
            className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest rounded-sm transition-all ${activeTab === tabName ? 'bg-emerald-500 text-black shadow-[0_0_10px_rgba(16,185,129,0.3)]' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
        >
            {label}
        </button>
    );

    return (
        <div className="space-y-6 animate-fade-in-up pb-10">
            <div className="border-b border-white/10 pb-4">
                <h1 className="text-3xl font-bold text-white font-display">Centro Multimedia</h1>
                <p className="mt-1 text-slate-400 font-mono text-xs">Repositorio de activos generados.</p>
            </div>
            
            <div className="cyber-panel p-2 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex items-center bg-black/40 rounded-sm p-1 border border-white/5">
                    <TabButton tabName="images" label="Visuales" />
                    <TabButton tabName="videos" label="Video" />
                    <TabButton tabName="audios" label="Audio" />
                </div>

                <div className="relative w-full sm:w-64">
                    <select
                        id="campaign-filter"
                        value={campaignFilter}
                        onChange={e => setCampaignFilter(e.target.value)}
                        className="cyber-input w-full p-2 appearance-none cursor-pointer text-xs uppercase tracking-wider"
                    >
                        <option value="all">Todas las Campañas</option>
                        {campaigns.map(c => <option key={c.documentId} value={c.documentId}>{c.name}</option>)}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
                        </svg>
                    </div>
                </div>
            </div>
            
            <div>
                {renderContent()}
                {isLoading && <p className="text-center text-emerald-500 mt-10 font-mono text-xs animate-pulse">SYNCING_ASSETS...</p>}
                {!isLoading && hasMore && (
                    <div className="text-center mt-8">
                        <button onClick={() => loadMedia(activeTab, page, false)} className="cyber-button-secondary px-6 py-2 text-xs">
                            Cargar Más
                        </button>
                    </div>
                )}
            </div>
            {selectedImage && <ImageDetailModal image={selectedImage} onClose={handleCloseModal} />}
        </div>
    );
};

export default MediaResources;
