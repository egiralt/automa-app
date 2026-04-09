import { Notification, NotificationStatus } from '../types';
import apiClient, { StrapiCollectionResponse, StrapiSingleResponse } from './apiClient';

// --- API DATA MAPPING ---
const getRelationDocumentId = (relation: any): string | undefined => {
    // Strapi v5 returns populated relations as a flat object
    if (relation && typeof relation.documentId === 'string') {
        return relation.documentId;
    }
    return undefined;
}


const strapiNotificationToApp = (item: any): Notification => {
    const attrs = item;

    const companyDocId = getRelationDocumentId(attrs.company);
    if (!companyDocId) {
        throw new Error(`Notification ${item.id} is missing a related company documentId.`);
    }

    return {
        id: attrs.documentId, // Use documentId as the primary identifier in the app
        documentId: attrs.documentId,
        companyDocumentId: companyDocId,
        campaignDocumentId: getRelationDocumentId(attrs.campaign),
        text: attrs.text,
        status: attrs.notification_status as NotificationStatus,
        entity: attrs.entity,
        createdAt: attrs.createdAt,
    };
};

// --- API SERVICE METHODS ---

const notificationFields = ['documentId', 'text', 'notification_status', 'entity', 'createdAt'];
const notificationFieldsQuery = notificationFields.map((f, i) => `fields[${i}]=${f}`).join('&');
const notificationPopulateQuery = `populate[company][fields][0]=documentId&populate[campaign][fields][0]=documentId`;
const baseNotificationQuery = `${notificationFieldsQuery}&${notificationPopulateQuery}`;


interface GetNotificationsResponse {
    notifications: Notification[];
    page: number;
    hasMore: boolean;
    unreadCount: number;
}

export const getNotifications = async (companyDocumentId: string, page: number, limit: number = 10): Promise<GetNotificationsResponse> => {
    const filterQuery = `filters[company][documentId][$eq]=${companyDocumentId}&filters[notification_status][$ne]=archived`;
    const sortQuery = `sort=createdAt:desc`;
    const paginationQuery = `pagination[page]=${page}&pagination[pageSize]=${limit}`;
    const queryString = `${baseNotificationQuery}&${filterQuery}&${sortQuery}&${paginationQuery}`;
    const response = await apiClient<StrapiCollectionResponse<any>>('/notifications', { queryString });

    const countQueryString = `filters[company][documentId][$eq]=${companyDocumentId}&filters[notification_status][$eq]=new&pagination[pageSize]=1&fields[0]=id`;
    const countResponse = await apiClient<StrapiCollectionResponse<any>>('/notifications', { queryString: countQueryString });

    return {
        notifications: response.data.map(strapiNotificationToApp),
        page: response.meta.pagination.page,
        hasMore: response.meta.pagination.page < response.meta.pagination.pageCount,
        unreadCount: countResponse.meta.pagination.total,
    };
};

export const getLatestNotifications = async (companyDocumentId: string): Promise<Notification[]> => {
    const filterQuery = `filters[company][documentId][$eq]=${companyDocumentId}&filters[notification_status][$ne]=archived`;
    const sortQuery = `sort=createdAt:desc`;
    const paginationQuery = `pagination[limit]=5`;
    const queryString = `${baseNotificationQuery}&${filterQuery}&${sortQuery}&${paginationQuery}`;
    const response = await apiClient<StrapiCollectionResponse<any>>('/notifications', { queryString });
    return response.data.map(strapiNotificationToApp);
}

export const markAsRead = async (companyDocumentId: string, notificationDocumentId: string): Promise<Notification> => {
    await apiClient(`/notifications/${notificationDocumentId}`, {
        method: 'PUT',
        body: JSON.stringify({ notification_status: NotificationStatus.READ }),
    });
    // Re-fetch the full notification to get populated data
    const response = await apiClient<StrapiSingleResponse<any>>(`/notifications/${notificationDocumentId}`, {
        queryString: baseNotificationQuery,
    });
    return strapiNotificationToApp(response.data);
};

export const archiveNotification = async (companyDocumentId: string, notificationDocumentId: string): Promise<Notification> => {
    await apiClient(`/notifications/${notificationDocumentId}`, {
        method: 'PUT',
        body: JSON.stringify({ notification_status: NotificationStatus.ARCHIVED }),
    });
    // Re-fetch the full notification to get populated data
    const response = await apiClient<StrapiSingleResponse<any>>(`/notifications/${notificationDocumentId}`, {
        queryString: baseNotificationQuery,
    });
    return strapiNotificationToApp(response.data);
};