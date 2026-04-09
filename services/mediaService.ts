import { ImageAsset, VideoAsset, AudioAsset } from '../types';
import apiClient, { StrapiCollectionResponse } from './apiClient';
import { STRAPI_CONFIG } from '../config';

// --- API DATA MAPPING ---

const getFullMediaUrl = (mediaUrl: string | null | undefined): string => {
    if (!mediaUrl) return '';
    if(mediaUrl.startsWith('http://') || mediaUrl.startsWith('https://')) {
        return mediaUrl;
    }
    return `${STRAPI_CONFIG.baseUrl.replace('/api', '')}${mediaUrl}`;
}

const strapiResourceToImageAsset = (item: any): ImageAsset => {
    const attrs = item;
    const campaignInfo = attrs.campaign;
    
    return {
        id: attrs.documentId,
        url: getFullMediaUrl(attrs.media_url),
        alt: attrs.prompt || 'Imagen de campaña',
        campaignDocumentId: campaignInfo ? campaignInfo.documentId : 'unknown',
        campaignName: campaignInfo ? campaignInfo.name : null,
        createdAt: attrs.createdAt,
    };
};

const strapiResourceToVideoAsset = (item: any): VideoAsset => {
    const attrs = item;
    const campaignInfo = attrs.campaign;
    return {
        id: attrs.documentId,
        thumbnailUrl: getFullMediaUrl(attrs.media_url),
        title: attrs.prompt || 'Video de campaña',
        duration: "0:00", // Not available in new data model
        campaignDocumentId: campaignInfo ? campaignInfo.documentId : 'unknown',
        campaignName: campaignInfo ? campaignInfo.name : null,
    };
};

const strapiResourceToAudioAsset = (item: any): AudioAsset => {
    const attrs = item;
    const campaignInfo = attrs.campaign;
    return {
        id: attrs.documentId,
        title: attrs.prompt || 'Audio de campaña',
        duration: "0:00", // Not available in new data model
        artist: 'Automa', // Not available in new data model
        campaignDocumentId: campaignInfo ? campaignInfo.documentId : 'unknown',
        campaignName: campaignInfo ? campaignInfo.name : null,
    };
};


// --- API SERVICE METHODS ---

interface PaginatedAssetsResponse<T> {
    assets: T[];
    page: number;
    hasMore: boolean;
}

const getResources = async <T>(
    companyDocumentId: string,
    mediaType: 'image' | 'video' | 'audio',
    page: number,
    limit: number,
    mapper: (item: any) => T
): Promise<PaginatedAssetsResponse<T>> => {
    const resourceFields = ['documentId', 'media_url', 'prompt', 'createdAt'];
    const fieldsQuery = resourceFields.map((f, i) => `fields[${i}]=${f}`).join('&');
    const populateQuery = `populate=campaign`;
    const filterQuery = `filters[campaign][company][documentId][$eq]=${companyDocumentId}&filters[media_type][$eq]=${mediaType}`;
    const paginationQuery = `pagination[page]=${page}&pagination[pageSize]=${limit}`;
    const sortQuery = `sort=createdAt:desc`;
    const queryString = `${fieldsQuery}&${populateQuery}&${filterQuery}&${paginationQuery}&${sortQuery}`;
    
    try {
        const response = await apiClient<StrapiCollectionResponse<any>>('/resources', { queryString });
        const mappedAssets = response.data.map(mapper);
        
        return {
            assets: mappedAssets,
            page: response.meta.pagination.page,
            hasMore: response.meta.pagination.page < response.meta.pagination.pageCount,
        };
    } catch (error) {
        console.error(`Failed to fetch ${mediaType} from Strapi API. Error:`, error);
        return { assets: [], page: 1, hasMore: false };
    }
}

export const getImages = async (companyDocumentId: string, page: number, limit: number = 20): Promise<PaginatedAssetsResponse<ImageAsset>> => {
    return getResources(companyDocumentId, 'image', page, limit, strapiResourceToImageAsset);
};

export const getVideos = async (companyDocumentId: string, page: number, limit: number = 8): Promise<PaginatedAssetsResponse<VideoAsset>> => {
    return getResources(companyDocumentId, 'video', page, limit, strapiResourceToVideoAsset);
};

export const getAudios = async (companyDocumentId: string, page: number, limit: number = 8): Promise<PaginatedAssetsResponse<AudioAsset>> => {
    return getResources(companyDocumentId, 'audio', page, limit, strapiResourceToAudioAsset);
};