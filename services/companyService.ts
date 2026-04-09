
import { CompanyProfile, CompanyDocument, DocumentCategory, DocumentStatus, UserCompany, AccessRole } from '../types';
import apiClient, { StrapiCollectionResponse, StrapiSingleResponse } from './apiClient';
import { STRAPI_CONFIG } from '../config';

// --- DATA MAPPING ---

const strapiCompanyToAppProfile = (item: any): CompanyProfile => {
    const attributes = item;
    const logoPath = attributes.logo_path;
    let logoUrl: string | undefined = undefined;

    if (logoPath) {
        if (logoPath.startsWith('http://') || logoPath.startsWith('https://')) {
            logoUrl = logoPath;
        } else {
            logoUrl = `${STRAPI_CONFIG.baseUrl.replace('/api', '')}${logoPath}`;
        }
    }
    return {
        documentId: attributes.documentId,
        name: attributes.name || '',
        industry: attributes.sector || '',
        website: attributes.website || '',
        description: attributes.description || '',
        contactName: `${attributes.contact_firstName || ''} ${attributes.contact_lastName || ''}`.trim(),
        contactEmail: attributes.contact_email || '',
        targetAudience: attributes.target || '',
        communicationStyle: attributes.communication_style || '',
        authorizedChannels: attributes.channels ? attributes.channels.split(',').map((c: string) => c.trim()) : [],
        logoUrl: logoUrl,
        isGaConnected: attributes.is_ga_linked || false,
        isGcalConnected: attributes.is_gcal_linked || false,
    };
};

const appProfileToStrapiCompany = (profile: Partial<CompanyProfile>): any => {
    const [firstName, ...lastNameParts] = (profile.contactName || '').split(' ');
    const lastName = lastNameParts.join(' ');
    return {
        name: profile.name,
        sector: profile.industry,
        website: profile.website,
        description: profile.description,
        contact_firstName: firstName,
        contact_lastName: lastName,
        contact_email: profile.contactEmail,
        target: profile.targetAudience,
        communication_style: profile.communicationStyle,
        channels: profile.authorizedChannels?.join(','),
        // Logo is handled via upload endpoint
    };
}

// Helper to normalize Role strings from API (lowercase) to App Enum (Capitalized)
const mapApiRoleToAccessRole = (role: string): AccessRole => {
    return role?.toLowerCase() === 'editor' ? AccessRole.EDITOR : AccessRole.READER;
};

// Maps from the 'company-acl' response, which contains the company object inside it.
const strapiAclToUserCompany = (item: any): UserCompany => {
    const company = item.company;
    if (!company) {
        throw new Error("ACL record missing company relation");
    }

    const logoPath = company.logo_path;
    let logoUrl: string | undefined = undefined;

    if (logoPath) {
        if (logoPath.startsWith('http://') || logoPath.startsWith('https://')) {
            logoUrl = logoPath;
        } else {
            logoUrl = `${STRAPI_CONFIG.baseUrl.replace('/api', '')}${logoPath}`;
        }
    }

    return {
        documentId: company.documentId,
        name: company.name || '',
        logoUrl,
        role: mapApiRoleToAccessRole(item.role), // Normalize Role
    };
};

// --- API SERVICE METHODS ---

export const createCompany = async (userId: string, companyData: Partial<CompanyProfile>): Promise<CompanyProfile> => {
    // 1. Create the Company
    const payload = {
        ...appProfileToStrapiCompany(companyData),
        owner: userId,
    };
    const response = await apiClient<StrapiSingleResponse<any>>('/companies', {
        method: 'POST',
        body: JSON.stringify(payload)
    });
    
    const createdCompany = response.data;

    // 2. Create the Admin ACL for the creator
    // This ensures they appear in the ACL list and have editor rights
    await apiClient('/company-acls', {
        method: 'POST',
        body: JSON.stringify({
            user: userId,
            company: createdCompany.documentId,
            role: AccessRole.EDITOR
        })
    });

    return strapiCompanyToAppProfile(createdCompany);
};

export const getCompaniesForUser = async (userId: string): Promise<UserCompany[]> => {
    // Fetch from company-acls to get companies the user has explicit access to + their role
    const aclFields = 'role';
    const companyFields = ['name', 'logo_path', 'documentId'];
    
    // Populate company relation
    const populateQuery = `populate[company][fields]=${companyFields.join(',')}`;
    // Filter by user
    const filterQuery = `filters[user][documentId][$eq]=${userId}`;
    
    const queryString = `fields[0]=${aclFields}&${populateQuery}&${filterQuery}&sort=createdAt:asc`;
    
    const response = await apiClient<StrapiCollectionResponse<any>>('/company-acls', { queryString });
    return response.data.map(strapiAclToUserCompany);
};

export const getCompanyProfile = async (companyDocumentId: string): Promise<CompanyProfile> => {
    const fields = [
        'name', 'sector', 'website', 'description', 'contact_firstName', 
        'contact_lastName', 'contact_email', 'target', 'communication_style', 
        'channels', 'is_ga_linked', 'is_gcal_linked', 'logo_path', 'documentId'
    ];
    const queryString = fields.map((f, i) => `fields[${i}]=${f}`).join('&');
    
    const response = await apiClient<StrapiSingleResponse<any>>(`/companies/${companyDocumentId}`, { queryString });
    return strapiCompanyToAppProfile(response.data);
}

export const updateCompanyProfile = async (companyDocumentId: string, updatedProfile: CompanyProfile): Promise<CompanyProfile> => {
    const payload = appProfileToStrapiCompany(updatedProfile);
    const response = await apiClient<StrapiSingleResponse<any>>(`/companies/${companyDocumentId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
    return strapiCompanyToAppProfile(response.data);
}

export const updateCompanyLogo = async (companyDocumentId: string, file: File): Promise<CompanyProfile> => {
    const formData = new FormData();
    formData.append('files', file);
    formData.append('ref', 'api::company.company'); // Strapi v4 relation syntax
    formData.append('refId', companyDocumentId);
    formData.append('field', 'logo');

    const uploadResponse = await fetch(`${STRAPI_CONFIG.baseUrl.replace('/api', '')}/api/upload`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${STRAPI_CONFIG.apiKey}` },
        body: formData,
    });

    if (!uploadResponse.ok) {
        throw new Error('Failed to upload logo to Strapi');
    }

    return getCompanyProfile(companyDocumentId);
};

export const deleteCompanyLogo = async (companyDocumentId: string): Promise<CompanyProfile> => {
    const response = await apiClient<StrapiSingleResponse<any>>(`/companies/${companyDocumentId}`, {
        method: 'PUT',
        body: JSON.stringify({ logo: null }),
    });
    return strapiCompanyToAppProfile(response.data);
};


// Note: Document management is complex and often requires custom endpoints.
// The following functions are placeholders and would need a 'documents' collection in Strapi.

export const getDocuments = async (companyDocumentId: string): Promise<CompanyDocument[]> => {
    console.warn("getDocuments is not implemented for Strapi.");
    return [];
}

export const addDocument = async (companyDocumentId: string, file: File, category: DocumentCategory): Promise<CompanyDocument> => {
    console.warn("addDocument is not implemented for Strapi.");
    throw new Error("Function not implemented.");
}

export const updateDocumentStatus = async (companyDocumentId: string, docDocumentId: string, status: DocumentStatus): Promise<CompanyDocument> => {
    console.warn("updateDocumentStatus is not implemented for Strapi.");
    throw new Error("Function not implemented.");
}
