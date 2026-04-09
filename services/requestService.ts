import { User, ServiceId, Campaign } from '../types';
import { AUTOMA_CONFIG } from '../config';

interface RequestServiceResult {
    updatedUser: User;
    newCampaign?: Campaign;
}

export const requestNewService = async (user: User, serviceId: ServiceId): Promise<RequestServiceResult> => {
    console.log(`User ${user.email} requesting service ${serviceId} via Automa Agent`);

    // In a real app, form data would be passed in here too.
    const requestBody = {
        userId: user.userId,
        companyId: user.activeCompanyDocumentId, // Use documentId
        serviceId: serviceId,
    };

    const response = await fetch(`${AUTOMA_CONFIG.baseUrl}/api/service-requests`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            // In a real app, an auth token would be sent.
            // 'Authorization': `Bearer ${user.sessionToken}`
        },
        body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
        // Try to parse the error from the backend, otherwise throw a generic error.
        const errorData = await response.json().catch(() => ({ 
            message: 'An unknown error occurred while requesting the service.' 
        }));
        throw new Error(errorData.message);
    }

    // The backend is expected to return the updated user object and a new campaign if one was created.
    return response.json();
};