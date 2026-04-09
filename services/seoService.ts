
import { SeoProperty } from '../types';

export const addSeoProperty = async (companyId: string, propertyData: Pick<SeoProperty, 'name' | 'url' | 'type' | 'description' | 'conversionGoals' | 'targetKeywords' | 'competitors'>): Promise<SeoProperty> => {
     console.log(`[SEO MOCK] Adding property to company ${companyId}`, propertyData);
     const newProperty: SeoProperty = {
         ...propertyData,
         id: `prop${Date.now()}`,
         status: 'Sin Datos',
     };
     return new Promise(resolve => setTimeout(() => resolve(newProperty), 700));
}

export const forceScrapping = async (propertyId: string): Promise<{ success: boolean }> => {
    console.log(`[SEO MOCK] Forcing scrap on property ${propertyId}`);
    return new Promise(resolve => setTimeout(() => resolve({ success: true }), 1000));
}

export const getSeoProperties = async (companyId: string): Promise<SeoProperty[]> => {
    console.log(`[SEO MOCK] Fetching properties for company ${companyId}`);
    // Return empty array or mock data
    return new Promise(resolve => setTimeout(() => resolve([]), 500));
}

export const deleteSeoProperty = async (propertyId: string): Promise<boolean> => {
    console.log(`[SEO MOCK] Deleting property ${propertyId}`);
    return new Promise(resolve => setTimeout(() => resolve(true), 500));
}
