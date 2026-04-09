
import { Campaign, CampaignStatus, GoogleAnalyticsConfig, AccessRole, CampaignMetrics } from '../types';
import apiClient, { StrapiCollectionResponse, StrapiSingleResponse } from './apiClient';
import { STRAPI_CONFIG } from '../config';

// --- DATA MAPPING ---

const mapApiStatusToCampaignStatus = (status: string): CampaignStatus => {
    const statusMap: { [key: string]: CampaignStatus } = {
        created: CampaignStatus.CREATED,
        request_changes: CampaignStatus.REQUEST_CHANGES,
        approved: CampaignStatus.APPROVED,
        in_progress: CampaignStatus.IN_PROGRESS,
        finished: CampaignStatus.FINISHED,
        canceled: CampaignStatus.CANCELED,
    };
    return statusMap[status?.toLowerCase()] || CampaignStatus.CREATED;
};

const mapCampaignStatusToApiStatus = (status: CampaignStatus): string => {
    const statusMap: { [key in CampaignStatus]: string } = {
        [CampaignStatus.CREATED]: 'created',
        [CampaignStatus.REQUEST_CHANGES]: 'request_changes',
        [CampaignStatus.APPROVED]: 'approved',
        [CampaignStatus.IN_PROGRESS]: 'in_progress',
        [CampaignStatus.FINISHED]: 'finished',
        [CampaignStatus.CANCELED]: 'canceled',
    };
    return statusMap[status] || 'created';
}

// Helper to normalize Role strings from API (lowercase) to App Enum (Capitalized)
const mapApiRoleToAccessRole = (role: string): AccessRole => {
    return role?.toLowerCase() === 'editor' ? AccessRole.EDITOR : AccessRole.READER;
};

// Extracts campaign data from a campaign-acl record
const strapiAclToAppCampaign = (aclItem: any): Campaign => {
    const attributes = aclItem.campaign;
    
    if (!attributes) {
        throw new Error("ACL Record missing campaign data");
    }
    
    const status = mapApiStatusToCampaignStatus(attributes.campaign_status);

    const googleAnalytics: GoogleAnalyticsConfig = {
        isLinked: attributes.is_ga_linked || false,
        propertyId: attributes.ga_property_id,
        propertyName: attributes.ga_property_name,
        conversionEvent: attributes.ga_conversion_event,
        campaignBudget: attributes.ga_campaign_budget,
    };

    const campaignImage = attributes.logo_path;
    let campaignImageUrl = `https://picsum.photos/seed/campaign${attributes.documentId}/1200/600`;
    if (campaignImage) {
        if(campaignImage.startsWith('http://') || campaignImage.startsWith('https://')) {
            campaignImageUrl = campaignImage;
        } else {
            campaignImageUrl = `${STRAPI_CONFIG.baseUrl.replace('/api', '')}${campaignImage}`
        }
    }

    // Map Metrics component if exists
    const metrics: CampaignMetrics | undefined = attributes.metrics ? {
        activeUsers: attributes.metrics.active_users,
        historicalCtr: attributes.metrics.historical_ctr,
        bounceRate: attributes.metrics.bounce_rate,
        retentionRate: attributes.metrics.retention_rate,
        conversionRate: attributes.metrics.conversion_rate,
        averageTicket: attributes.metrics.average_ticket,
        contentQualityMin: attributes.metrics.content_quality_min,
        contentQualityMax: attributes.metrics.content_quality_max,
        feedCompetition: attributes.metrics.feed_competition,
        seasonalityFactor: attributes.metrics.seasonality_factor,
        influencerImpact: attributes.metrics.influencer_impact,
    } : undefined;

    return {
        id: attributes.documentId, 
        documentId: attributes.documentId,
        name: attributes.name,
        description: attributes.campaign_description,
        keyObjectives: attributes.key_objetives,
        proposalMarkdown: attributes.proposal || '## Propuesta no disponible',
        campaignImage: campaignImageUrl,
        recommendedHashtags: attributes.main_hashtags ? attributes.main_hashtags.split(',').map((h: string) => h.trim()) : [],
        startDate: attributes.start_date || new Date().toISOString().split('T')[0],
        endDate: attributes.end_date || new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split('T')[0],
        generalPlan: attributes.general_plan,
        status,
        weeklyGrids: [], 
        rating: attributes.votes || 0,
        totalEngagement: attributes.total_engagement || 0,
        channels: attributes.channels ? attributes.channels.split(',').map((c: string) => c.trim()) : [],
        targetAudience: attributes.target_audience || '',
        tasks: [], 
        googleAnalytics,
        analyticsData: undefined,
        userRole: mapApiRoleToAccessRole(aclItem.role), // Normalize role here
        
        // New Fields (mapped)
        metrics
    };
};

// Helper to convert a single direct campaign fetch to AppCampaign (defaults to Editor if direct fetch allowed)
const strapiCampaignToAppCampaignDirect = (attributes: any): Campaign => {
    const status = mapApiStatusToCampaignStatus(attributes.campaign_status);
    
     const googleAnalytics: GoogleAnalyticsConfig = {
        isLinked: attributes.is_ga_linked || false,
        propertyId: attributes.ga_property_id,
        propertyName: attributes.ga_property_name,
        conversionEvent: attributes.ga_conversion_event,
        campaignBudget: attributes.ga_campaign_budget,
    };

    const campaignImage = attributes.logo_path;
    let campaignImageUrl = `https://picsum.photos/seed/campaign${attributes.documentId}/1200/600`;
    if (campaignImage) {
        if(campaignImage.startsWith('http://') || campaignImage.startsWith('https://')) {
            campaignImageUrl = campaignImage;
        } else {
            campaignImageUrl = `${STRAPI_CONFIG.baseUrl.replace('/api', '')}${campaignImage}`
        }
    }

    // Map Metrics component if exists
    const metrics: CampaignMetrics | undefined = attributes.metrics ? {
        activeUsers: attributes.metrics.active_users,
        historicalCtr: attributes.metrics.historical_ctr,
        bounceRate: attributes.metrics.bounce_rate,
        retentionRate: attributes.metrics.retention_rate,
        conversionRate: attributes.metrics.conversion_rate,
        averageTicket: attributes.metrics.average_ticket,
        contentQualityMin: attributes.metrics.content_quality_min,
        contentQualityMax: attributes.metrics.content_quality_max,
        feedCompetition: attributes.metrics.feed_competition,
        seasonalityFactor: attributes.metrics.seasonality_factor,
        influencerImpact: attributes.metrics.influencer_impact,
    } : undefined;

    return {
        id: attributes.documentId,
        documentId: attributes.documentId,
        name: attributes.name,
        description: attributes.campaign_description,
        keyObjectives: attributes.key_objetives,
        proposalMarkdown: attributes.proposal || '## Propuesta no disponible',
        campaignImage: campaignImageUrl,
        recommendedHashtags: attributes.main_hashtags ? attributes.main_hashtags.split(',').map((h: string) => h.trim()) : [],
        startDate: attributes.start_date || new Date().toISOString().split('T')[0],
        endDate: attributes.end_date || new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split('T')[0],
        generalPlan: attributes.general_plan,
        status,
        weeklyGrids: [],
        rating: attributes.votes || 0,
        totalEngagement: attributes.total_engagement || 0,
        channels: attributes.channels ? attributes.channels.split(',').map((c: string) => c.trim()) : [],
        targetAudience: attributes.target_audience || '',
        tasks: [],
        googleAnalytics,
        analyticsData: undefined,
        userRole: AccessRole.EDITOR, // Default fallback for direct fetch without ACL context
        
        // New Fields
        metrics
    };
}


// --- API SERVICE METHODS ---

const campaignFields = [
    'documentId', 'name', 'campaign_description', 'key_objetives', 'proposal', 
    'main_hashtags', 'start_date', 'end_date', 'general_plan', 'campaign_status', 
    'votes', 'total_engagement', 'channels', 'target_audience', 
    'is_ga_linked', 'ga_property_id', 'ga_property_name', 
    'ga_conversion_event', 'ga_campaign_budget', 'logo_path'
 
];

interface GetCampaignsResponse {
    campaigns: Campaign[];
    page: number;
    totalPages: number;
}

export const getCampaigns = async (companyDocumentId: string, page: number, limit: number = 10): Promise<GetCampaignsResponse> => {
    // 1. Get the current user ID from storage
    const token = localStorage.getItem('automa_jwt');
    if (!token) throw new Error("No token found");
    
    const userRes = await apiClient<any>('/users/me', { useUserAuth: true });
    const userId = userRes.documentId;

    // 2. Fetch Campaign ACLs filtered by User AND by Campaign->Company
    const paginationQuery = `pagination[page]=${page}&pagination[pageSize]=${limit}`;
    const aclFilter = `filters[users][documentId][$eq]=${userId}`;
    // Deep filter: Filter ACLs where the related campaign belongs to the specific company
    const companyFilter = `filters[campaign][company][documentId][$eq]=${companyDocumentId}`;
    
    // Ensure fields and metrics component are populated
    const campaignPopulate = `populate[campaign][fields]=${campaignFields.join(',')}&populate[campaign][populate]=metrics`;
    const sortQuery = `sort=createdAt:desc`;
    
    const queryString = `${aclFilter}&${companyFilter}&${campaignPopulate}&${paginationQuery}&${sortQuery}`;
    
    const response = await apiClient<StrapiCollectionResponse<any>>('/campaign-acls', { queryString });
    
    return {
        campaigns: response.data.map(strapiAclToAppCampaign),
        page: response.meta.pagination.page,
        totalPages: response.meta.pagination.pageCount,
    };
};

export const getCampaign = async (campaignDocumentId: string): Promise<Campaign> => {
    const fieldsQuery = campaignFields.map((field, index) => `fields[${index}]=${field}`).join('&');
    const populateQuery = 'populate=metrics';
    
    const response = await apiClient<StrapiSingleResponse<any>>(`/campaigns/${campaignDocumentId}`, {
        queryString: `${fieldsQuery}&${populateQuery}`,
    });
    return strapiCampaignToAppCampaignDirect(response.data);
};

export const updateCampaignStatus = async (campaignDocumentId: string, status: CampaignStatus, modificationNote?: string): Promise<Campaign> => {
    const payload: any = { campaign_status: mapCampaignStatusToApiStatus(status) };
    if (status === CampaignStatus.REQUEST_CHANGES && modificationNote) {
        payload.modification_note = modificationNote;
    }
    await apiClient(`/campaigns/${campaignDocumentId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
    return getCampaign(campaignDocumentId);
};

export const updateCampaignMetrics = async (campaignDocumentId: string, metrics: CampaignMetrics): Promise<Campaign> => {
    // Map the app metrics object to the Strapi component structure fields (snake_case)
    const strapiMetrics = {
        active_users: metrics.activeUsers,
        historical_ctr: metrics.historicalCtr,
        bounce_rate: metrics.bounceRate,
        retention_rate: metrics.retentionRate,
        conversion_rate: metrics.conversionRate,
        average_ticket: metrics.averageTicket,
        content_quality_min: metrics.contentQualityMin,
        content_quality_max: metrics.contentQualityMax,
        feed_competition: metrics.feedCompetition,
        seasonality_factor: metrics.seasonalityFactor,
        influencer_impact: metrics.influencerImpact,
    };

    await apiClient(`/campaigns/${campaignDocumentId}`, {
        method: 'PUT',
        body: JSON.stringify({ metrics: strapiMetrics }),
    });
    
    return getCampaign(campaignDocumentId);
};

export const archiveCampaign = async (companyDocumentId: string, campaignDocumentId: string): Promise<boolean> => {
    await apiClient(`/campaigns/${campaignDocumentId}`, { method: 'DELETE' });
    return true;
};

export const saveCampaignAnalyticsConfig = async (campaignDocumentId: string, config: Omit<GoogleAnalyticsConfig, 'isLinked'>): Promise<Campaign> => {
    const payload = {
        is_ga_linked: true,
        ga_property_id: config.propertyId,
        ga_property_name: config.propertyName,
        ga_conversion_event: config.conversionEvent,
        ga_campaign_budget: config.campaignBudget,
    };
    await apiClient(`/campaigns/${campaignDocumentId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
    return getCampaign(campaignDocumentId);
};

export const rateCampaign = async (campaignDocumentId: string, rating: number): Promise<Campaign> => {
    await apiClient(`/campaigns/${campaignDocumentId}`, {
        method: 'PUT',
        body: JSON.stringify({ votes: rating }),
    });
    return getCampaign(campaignDocumentId);
};
