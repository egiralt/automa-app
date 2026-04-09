import { GoogleAnalyticsAccount, GoogleAnalyticsProperty, GoogleAnalyticsConversionEvent, CampaignAnalytics } from '../types';
import { AUTOMA_CONFIG } from '../config';

// The base URL for our backend that securely communicates with Google APIs.
const GOOGLE_API_PATH = '/api/google';

// MOCK RESPONSES from our backend. In a real scenario, fetch would get these.
const MOCK_ACCOUNTS: GoogleAnalyticsAccount[] = [
    { id: 'accounts/1001', displayName: 'Mi Cuenta Principal' },
    { id: 'accounts/1002', displayName: 'Cuenta de Cliente XYZ' },
];
const MOCK_PROPERTIES: GoogleAnalyticsProperty[] = [
    { id: 'properties/2001', displayName: 'Mi Sitio Web (minegociocreativo.com)', accountId: 'accounts/1001' },
    { id: 'properties/2002', displayName: 'App Móvil - iOS', accountId: 'accounts/1001' },
    { id: 'properties/2003', displayName: 'Blog Corporativo', accountId: 'accounts/1001' },
    { id: 'properties/2004', displayName: 'Sitio Web del Cliente (clientexyz.com)', accountId: 'accounts/1002' },
];
const MOCK_EVENTS: GoogleAnalyticsConversionEvent[] = [
    { id: 'events/3001', eventName: 'purchase', propertyId: 'properties/2001' },
    { id: 'events/3002', eventName: 'form_submit', propertyId: 'properties/2001' },
    { id: 'events/3003', eventName: 'newsletter_signup', propertyId: 'properties/2001' },
    { id: 'events/3004', eventName: 'first_open', propertyId: 'properties/2002' },
    { id: 'events/3005', eventName: 'in_app_purchase', propertyId: 'properties/2002' },
    { id: 'events/3006', eventName: 'view_article', propertyId: 'properties/2003' },
    { id: 'events/3007', eventName: 'comment_submit', propertyId: 'properties/2003' },
    { id: 'events/3008', eventName: 'contact_form_sent', propertyId: 'properties/2004' },
];

/**
 * Sends the OAuth code to the backend to be exchanged for tokens.
 * The backend will store tokens securely.
 */
export const exchangeCodeForToken = async (code: string, companyDocumentId: string): Promise<{ success: boolean }> => {
    console.log(`[API REAL] Exchanging auth code for company ${companyDocumentId} via backend.`);
    
    // This simulates a fetch call to our backend.
    // In a real app, this would be:
    // const response = await fetch(`${AUTOMA_CONFIG.baseUrl}${GOOGLE_API_PATH}/exchange-code`, {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({ code, companyId: companyDocumentId }),
    // });
    // if (!response.ok) throw new Error("Failed to exchange code");
    // return response.json();

    return new Promise(resolve => setTimeout(() => resolve({ success: true }), 500));
};

/**
 * Fetches the user's Google Analytics accounts and properties from our backend.
 */
export const getAccountsAndProperties = async (companyDocumentId: string): Promise<{
    accounts: GoogleAnalyticsAccount[];
    properties: GoogleAnalyticsProperty[];
}> => {
    console.log(`[API REAL] Fetching GA accounts for company ${companyDocumentId} via backend.`);
    // const response = await fetch(`${AUTOMA_CONFIG.baseUrl}${GOOGLE_API_PATH}/analytics/accounts?cy=${companyDocumentId}`);
    // if (!response.ok) throw new Error("Failed to fetch GA accounts");
    // return response.json();
    
    return new Promise(resolve => setTimeout(() => resolve({ accounts: MOCK_ACCOUNTS, properties: MOCK_PROPERTIES }), 800));
};

/**
 * Fetches conversion events for a specific GA property from our backend.
 */
export const getConversionEventsForProperty = async (companyDocumentId: string, propertyId: string): Promise<GoogleAnalyticsConversionEvent[]> => {
     console.log(`[API REAL] Fetching conversion events for property ${propertyId} via backend.`);
    // const response = await fetch(`${AUTOMA_CONFIG.baseUrl}${GOOGLE_API_PATH}/analytics/conversion-events?cy=${companyDocumentId}&prop=${propertyId}`);
    // if (!response.ok) throw new Error("Failed to fetch conversion events");
    // const data = await response.json();
    // return data.events;

    const filteredEvents = MOCK_EVENTS.filter(e => e.propertyId === propertyId);
    return new Promise(resolve => setTimeout(() => resolve(filteredEvents), 400));
};


/**
 * Fetches analytics report data for a configured campaign from our backend.
 */
export const getAnalyticsData = async (
    companyDocumentId: string, 
    propertyId: string, 
    startDate: string, 
    endDate: string
): Promise<CampaignAnalytics> => {
     console.log(`[API REAL] Fetching analytics report for property ${propertyId} via backend for company ${companyDocumentId}.`);
     // const response = await fetch(`${AUTOMA_CONFIG.baseUrl}${GOOGLE_API_PATH}/analytics/report?cy=${companyDocumentId}&prop=${propertyId}&start=${startDate}&end=${endDate}`);
     // if (!response.ok) throw new Error("Failed to fetch analytics data");
     // return response.json();
     
     // Generate dynamic mock data for the report
    const diffTime = Math.abs(new Date(endDate).getTime() - new Date(startDate).getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 30;

    const totalUsers = Math.floor(Math.random() * 5000) + 1000;
    const sessions = Math.floor(totalUsers * (1.2 + Math.random() * 0.5));
    const conversions = Math.floor(sessions * (0.01 + Math.random() * 0.04));
    const budget = 500; // Assuming a mock budget
    const costPerConversion = conversions > 0 ? budget / conversions : 0;

    const dailySessions: { date: string; sessions: number }[] = [];
    if (diffDays > 0 && sessions > 0) {
        for (let i = 0; i < diffDays; i++) {
            const date = new Date(startDate);
            date.setDate(new Date(startDate).getDate() + i);
            dailySessions.push({
                date: date.toISOString().split('T')[0],
                sessions: Math.floor(Math.random() * (sessions / diffDays * 1.5) + (sessions / diffDays * 0.5)),
            });
        }
    }

    const sourceSessions: { sourceMedium: string; sessions: number }[] = [
        { sourceMedium: 'google / cpc', sessions: Math.floor(sessions * 0.4) },
        { sourceMedium: 'instagram.com / social', sessions: Math.floor(sessions * 0.3) },
        { sourceMedium: 'facebook.com / social', sessions: Math.floor(sessions * 0.15) },
        { sourceMedium: '(direct) / (none)', sessions: Math.floor(sessions * 0.1) },
        { sourceMedium: 'newsletter / email', sessions: Math.floor(sessions * 0.05) },
    ];

    const mockReport: CampaignAnalytics = {
        lastUpdated: new Date().toISOString(),
        totalUsers,
        sessions,
        engagementRate: 0.45 + Math.random() * 0.2,
        conversions,
        costPerConversion,
        sessionsBySourceMedium: sourceSessions,
        dailySessions,
    };

    return new Promise(resolve => setTimeout(() => resolve(mockReport), 1200));
};