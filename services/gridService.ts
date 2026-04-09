
import { DailyPost, WeeklyGrid, WeeklyGridStatus } from '../types';
// Fix: Removed StrapiDataItem from import as it's not exported from apiClient.ts
import apiClient, { StrapiCollectionResponse, StrapiSingleResponse } from './apiClient';

// Fix: Defined StrapiDataItem locally as it is used only in this file.
// This interface represents the standard Strapi v4 data item structure.
interface StrapiDataItem<T> {
    id: number;
    attributes: T;
}

// --- DATA MAPPING (Moved from campaignService) ---

const strapiPostToAppPost = (item: any): DailyPost => {
    const attributes = item.attributes || item;

    if (!attributes || typeof attributes.documentId === 'undefined') {
        console.error("Malformed post data from API:", item);
        return {
            id: `error-${Math.random()}`,
            documentId: `error-${Math.random()}`,
            publicationDate: new Date().toISOString(),
            message: 'Error: Datos del post no encontrados',
            channel: 'unknown',
            media: null,
        };
    }
    return {
        id: item.id.toString(),
        documentId: attributes.documentId,
        publicationDate: attributes.publication_date,
        message: attributes.message,
        message_language: attributes.message_language,
        media: attributes.media || null,
        channel: attributes.channel,
        imageUrl: attributes.image_url,
        videoUrl: attributes.video_url,
        videoThumbnailUrl: attributes.video_thumbnail_url,
        imagePrompt: attributes.image_prompt,
        videoPrompt: attributes.video_prompt,
    };
};

const mapApiGridStatusToEnum = (status: string): WeeklyGridStatus => {
    const statusMap: { [key: string]: WeeklyGridStatus } = {
        pending: WeeklyGridStatus.PENDING,
        approved: WeeklyGridStatus.APPROVED,
        'in-progress': WeeklyGridStatus.IN_PROGRESS,
        completed: WeeklyGridStatus.COMPLETED,
    };
    return statusMap[status?.toLowerCase()] || WeeklyGridStatus.PENDING;
};


const strapiGridToAppGrid = (item: StrapiDataItem<any>): WeeklyGrid => {
    const attributes = item.attributes || item;
    
    // The API response for grids includes daily_posts as a flat array of objects
    // where each object are the attributes of the post, plus its numeric id.
    const postsFromApi = attributes.daily_posts || [];
    const mappedPosts = postsFromApi.map((postData: any) => {
        const postItem = { id: postData.id, attributes: postData };
        return strapiPostToAppPost(postItem);
    });

    return {
        id: item.id.toString(),
        status: mapApiGridStatusToEnum(attributes.grid_status),
        publicationFrequency: attributes.publication_frequency || 0,
        estimatedEngagement: attributes.estimated_engagment || 0,
        publicationStartDate: attributes.publication_start_date || '',
        publicationEndDate: attributes.publication_end_date || '',
        hashtags: attributes.hashtags || '',
        goal: attributes.goal || '',
        highlightFormats: attributes.highlight_formats ? attributes.highlight_formats.split(',').map((f: string) => f.trim()) : [],
        communicationTone: attributes.communication_tone || '',
        channels: attributes.channels ? attributes.channels.split(',').map((c: string) => c.trim()) : [],
        posts: mappedPosts,
    };
};

// --- API SERVICE METHODS ---

const postFields = ['documentId', 'publication_date', 'message', 'message_language', 'media', 'channel', 'image_url', 'video_url', 'image_prompt', 'video_prompt', 'video_thumbnail_url'];
const gridFields = ['grid_status', 'publication_frequency', 'estimated_engagment', 'hashtags', 'publication_start_date', 'publication_end_date', 'goal', 'highlight_formats', 'communication_tone', 'channels'];

export const getGridsForCampaign = async (campaignDocumentId: string): Promise<WeeklyGrid[]> => {
    const gridFieldsQuery = gridFields.map((f, i) => `fields[${i}]=${f}`).join('&');
    
    // Specify all fields for the daily_posts relation
    const postFieldsPopulate = postFields.map(f => `daily_posts.${f}`).join('&');
    const populateQuery = `populate[daily_posts][fields]=${postFields.join(',')}`;

    const filterQuery = `filters[campaign][documentId][$eq]=${campaignDocumentId}`;
    const paginationQuery = `pagination[pageSize]=100`; // Fetch all grids for a campaign

    const queryString = `${gridFieldsQuery}&${populateQuery}&${filterQuery}&${paginationQuery}`;
    
    const response = await apiClient<StrapiCollectionResponse<StrapiDataItem<any>>>('/weekly-grids', { queryString });
    
    const grids = response.data.map(strapiGridToAppGrid);
    
    return grids.sort((a, b) => new Date(a.publicationStartDate).getTime() - new Date(b.publicationStartDate).getTime());
};

export const updatePostMessage = async (postDocumentId: string, message: string, languageCode?: string): Promise<DailyPost> => {
    const payload: { message: string; message_language?: string } = { message };
    if (languageCode) {
        payload.message_language = languageCode;
    }
    const response = await apiClient<StrapiSingleResponse<StrapiDataItem<any>>>(`/daily-posts/${postDocumentId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
    // The response from the PUT request in Strapi usually returns the updated data.
    return strapiPostToAppPost(response.data);
};
