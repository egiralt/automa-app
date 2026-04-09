
import { STRAPI_CONFIG } from '../config';

interface RequestOptions extends RequestInit {
    // Services construct their own query strings for complex cases like Strapi filters
    queryString?: string;
    requireAuth?: boolean; // Explicitly require user auth (unused logic mostly, but kept for compatibility)
    useUserAuth?: boolean; // NEW: Opt-in to use the User JWT instead of the Global API Key
}

// Generic Strapi response types
export interface StrapiCollectionResponse<T> {
    data: T[];
    meta: { pagination: { page: number; pageSize: number; pageCount: number; total: number; } };
}
export interface StrapiSingleResponse<T> { data: T; }

const apiClient = async <T>(endpoint: string, options: RequestOptions = {}): Promise<T> => {
    const { queryString, requireAuth, useUserAuth, ...fetchOptions } = options;
    
    const url = `${STRAPI_CONFIG.baseUrl}${endpoint}${queryString ? `?${queryString}` : ''}`;

    // Logic to determine which token to use
    const userJwt = localStorage.getItem('automa_jwt');
    
    // 1. Default to the global API Key from config. 
    // This ensures we have permissions to fetch data (Campaigns, Companies, etc.) 
    // that might be restricted for the default "Authenticated" role in Strapi.
    let token = STRAPI_CONFIG.apiKey;

    // 2. Only override with User JWT if explicitly requested (e.g., for /users/me)
    if (useUserAuth && userJwt) {
        token = userJwt;
    }

    const headers = new Headers({
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...fetchOptions.headers,
    });
    
    // For Strapi, data for POST/PUT is wrapped in a 'data' object.
    // Note: Auth endpoints (/auth/local) do NOT use the 'data' wrapper, handled in authService.
    if (fetchOptions.body && typeof fetchOptions.body === 'string' && !endpoint.startsWith('/auth')) {
        try {
            const bodyData = JSON.parse(fetchOptions.body);
            
            // Global safeguard: Ensure documentId is NEVER sent in the body for creation/updates
            const cleanData = (data: any) => {
                if (data && typeof data === 'object' && !Array.isArray(data)) {
                    if ('documentId' in data) {
                        delete data.documentId;
                    }
                }
                return data;
            };

            // Check if it's already wrapped or if it's a direct payload
            if (bodyData && !bodyData.data) {
                 fetchOptions.body = JSON.stringify({ data: cleanData(bodyData) });
            } else if (bodyData && bodyData.data) {
                 bodyData.data = cleanData(bodyData.data);
                 fetchOptions.body = JSON.stringify(bodyData);
            }
        } catch (e) {
            console.error("Could not parse body for Strapi data wrapping", e);
        }
    }

    try {
        const response = await fetch(url, {
            ...fetchOptions,
            headers,
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ 
                error: { message: 'The server returned an invalid error format.', details: {} } 
            }));
            const errorMessage = errorData.error?.message || `API Error`;
            const errorDetails = JSON.stringify(errorData.error?.details) || 'No details provided.';
            
            // Handle 401 explicitly - clear token if invalid AND we were using user auth
            if (response.status === 401 && useUserAuth && userJwt) {
                console.warn("User token expired or invalid. Clearing storage.");
                localStorage.removeItem('automa_jwt');
                // Optional: Redirect to login or trigger global logout event
            }

            console.error(`API call failed to ${url}: ${response.status} ${response.statusText}`, errorData);
            throw new Error(errorMessage);
        }

        if (response.status === 204 || response.headers.get('content-length') === '0') {
            return null as T;
        }
        
        return await response.json();

    } catch (error) {
        console.error("Network or API client error:", error);
        throw error;
    }
};

export default apiClient;
