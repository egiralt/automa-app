
import { ApiWorkflowNode, ApiWorkflowNodeGroup, WorkflowNodeParameter } from '../types';
import apiClient, { StrapiCollectionResponse } from './apiClient';
import { STRAPI_CONFIG } from '../config';

const getFullUrl = (path: string | null | undefined): string => {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    return `${STRAPI_CONFIG.baseUrl.replace('/api', '')}${path}`;
};

const mapStrapiToNodeGroup = (item: any): ApiWorkflowNodeGroup => {
    const attrs = item.attributes || item;
    return {
        id: item.id,
        documentId: attrs.documentId,
        name: attrs.name,
        description: attrs.description,
        active: attrs.active,
        position: attrs.position,
        parent: attrs.parent, 
        createdAt: attrs.createdAt,
        updatedAt: attrs.updatedAt
    };
};

const mapStrapiToNode = (item: any): ApiWorkflowNode => {
    const attrs = item.attributes || item;

    // Map Parameters: ensure options are split into an array if they come as string
    const parameters = (attrs.parameters || []).map((param: any) => {
        let options: string[] | undefined = undefined;
        if (param.options) {
            if (Array.isArray(param.options)) {
                options = param.options;
            } else if (typeof param.options === 'string') {
                // Handle comma or newline separated options
                options = param.options.includes('\n') 
                    ? param.options.split('\n').map((o: string) => o.trim()) 
                    : param.options.split(',').map((o: string) => o.trim());
            }
        }

        return {
            id: param.id,
            name: param.name,
            display_name: param.display_name,
            type: param.type,
            default: param.default,
            required: param.required,
            options
        } as WorkflowNodeParameter;
    });

    return {
        id: item.id,
        documentId: attrs.documentId,
        node_type: attrs.node_type,
        node_version: attrs.node_version,
        description: attrs.description,
        display_name: attrs.display_name,
        icon: getFullUrl(attrs.icon),
        is_trigger: attrs.is_trigger,
        group: attrs.group,
        createdAt: attrs.createdAt,
        updatedAt: attrs.updatedAt,
        
        // Map structure directly from Strapi definition
        inputs: attrs.inputs || [],
        outputs: attrs.outputs || [],
        parameters: parameters
    };
};

export const getWorkflowNodeGroups = async (): Promise<ApiWorkflowNodeGroup[]> => {
    const queryString = 'populate[parent][fields]=documentId&filters[active][$eq]=true&sort=position:asc&pagination[pageSize]=100';
    const response = await apiClient<StrapiCollectionResponse<any>>('/workflow-node-groups', { queryString });
    return response.data.map(mapStrapiToNodeGroup);
};

export const getWorkflowNodes = async (): Promise<ApiWorkflowNode[]> => {
    // We need to populate inputs, outputs, parameters, and group to build the full definition
    const populateQuery = 'populate[group][fields]=documentId&populate[group][fields]=name&populate[inputs]=*&populate[outputs]=*&populate[parameters]=*';
    const queryString = `${populateQuery}&pagination[pageSize]=100`;
    const response = await apiClient<StrapiCollectionResponse<any>>('/workflow-nodes', { queryString });
    return response.data.map(mapStrapiToNode);
};
