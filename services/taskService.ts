

import { Task, TaskStatus, TaskOrigin, TaskAssignee, TaskComment, Commenter } from '../types';
import apiClient, { StrapiCollectionResponse, StrapiSingleResponse } from './apiClient';

// --- DATA MAPPING ---
const mapApiStatusToTaskStatus = (status: string): TaskStatus => {
    const statusMap: { [key: string]: TaskStatus } = {
        'todo': TaskStatus.TODO,
        'in_progress': TaskStatus.IN_PROGRESS,
        'review': TaskStatus.REVIEW,
        'done': TaskStatus.DONE,
    };
    return statusMap[status] || TaskStatus.TODO;
};

const mapTaskStatusToApiStatus = (status: TaskStatus): string => {
    const statusMap: { [key in TaskStatus]: string } = {
        [TaskStatus.TODO]: 'todo',
        [TaskStatus.IN_PROGRESS]: 'in_progress',
        [TaskStatus.REVIEW]: 'review',
        [TaskStatus.DONE]: 'done',
    };
    return statusMap[status];
};


const strapiTaskToAppTask = (item: any): Task => {
    if (!item || !item.documentId) {
        console.error("Received malformed task item from API:", item);
        return {
            id: `malformed-${Date.now()}`,
            title: "Error: Tarea con datos inválidos",
            status: TaskStatus.TODO,
            origin: TaskOrigin.AUTOMA,
            assignedTo: TaskAssignee.AUTOMA,
            description: "Este item de tarea no pudo ser cargado correctamente desde el servidor.",
        };
    }
    const attributes = item;
    const campaignData = attributes.campaign;

    return {
        id: attributes.documentId,
        title: attributes.title,
        description: attributes.description,
        status: mapApiStatusToTaskStatus(attributes.task_status),
        origin: attributes.task_origin as TaskOrigin,
        assignedTo: attributes.asigned_to as TaskAssignee,
        dueDate: attributes.due_date,
        campaignDocumentId: campaignData ? campaignData.documentId : undefined,
        campaignName: campaignData ? campaignData.name : undefined,
        createdAt: attributes.createdAt,
        lastUpdated: attributes.updatedAt,
    };
};

const appTaskToStrapiPayload = (taskData: Partial<Task & { companyDocumentId?: string }>): any => {
    const payload: any = {};
    if (taskData.title !== undefined) payload.title = taskData.title;
    if (taskData.description !== undefined) payload.description = taskData.description;
    if (taskData.status) payload.task_status = mapTaskStatusToApiStatus(taskData.status);
    if (taskData.dueDate !== undefined) payload.due_date = taskData.dueDate;
    if (taskData.assignedTo) payload.asigned_to = taskData.assignedTo;
    if (taskData.origin) payload.task_origin = taskData.origin;

    // Handle relations. A task must have a company. Campaign is optional.
    if (taskData.companyDocumentId) {
        payload.company = taskData.companyDocumentId;
    }
    // If campaignDocumentId is provided (even if null/undefined), set it.
    // This allows un-assigning a task from a campaign.
    if ('campaignDocumentId' in taskData) {
        payload.campaign = taskData.campaignDocumentId;
    }
    
    return payload;
};

const strapiCommentToAppComment = (item: any): TaskComment => {
    const attributes = item;
    const taskData = attributes.task;

    return {
        id: attributes.documentId,
        documentId: attributes.documentId,
        comment: attributes.comment,
        commentedBy: attributes.commented_by as Commenter,
        createdAt: attributes.createdAt,
        taskDocumentId: taskData ? taskData.documentId : 'unknown',
    };
};


// --- API SERVICE METHODS ---

const taskFields = ['documentId', 'title', 'description', 'task_status', 'task_origin', 'asigned_to', 'due_date', 'createdAt', 'updatedAt'];
const taskFieldsQuery = taskFields.map((f, i) => `fields[${i}]=${f}`).join('&');
const taskPopulateQuery = `populate[campaign][fields][0]=documentId&populate[campaign][fields][1]=name&populate[company][fields][0]=documentId`;
const baseTaskQuery = `${taskFieldsQuery}&${taskPopulateQuery}`;

export const getTasksForCompany = async (companyDocumentId: string): Promise<Task[]> => {
    // CORRECTED FILTER: Filter directly on the company relationship.
    const filterQuery = `filters[company][documentId][$eq]=${companyDocumentId}`;
    const paginationQuery = `pagination[pageSize]=200`; // High limit to get all tasks
    const sortQuery = `sort=createdAt:asc`;
    const queryString = `${baseTaskQuery}&${filterQuery}&${paginationQuery}&${sortQuery}`;

    const response = await apiClient<StrapiCollectionResponse<any>>('/tasks', { queryString });
    return response.data.map(strapiTaskToAppTask);
};

export const createTask = async (taskData: Partial<Task> & { companyDocumentId: string }): Promise<Task> => {
    // The payload now correctly includes the direct company relationship.
    // documentId is NOT sent; Strapi generates it.
    const payload = appTaskToStrapiPayload(taskData);

    const createResponse = await apiClient<StrapiSingleResponse<any>>('/tasks', {
        method: 'POST',
        body: JSON.stringify(payload),
        queryString: baseTaskQuery // Use base query to get populated response
    });
    
    return strapiTaskToAppTask(createResponse.data);
};

export const updateTask = async (taskId: string, updates: Partial<Omit<Task, 'id'>>): Promise<Task> => {
    const payload = appTaskToStrapiPayload(updates);

    const response = await apiClient<StrapiSingleResponse<any>>(`/tasks/${taskId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
        queryString: baseTaskQuery
    });
    return strapiTaskToAppTask(response.data);
};

export const deleteTask = async (taskId: string): Promise<{ success: boolean }> => {
    // Step 1: Find the task by documentId to get its numeric ID, as DELETE requires it.
    const findQuery = `filters[documentId][$eq]=${taskId}&fields[0]=id`;
    const findResponse = await apiClient<StrapiCollectionResponse<any>>('/tasks', { queryString: findQuery });

    if (!findResponse.data || findResponse.data.length === 0) {
        console.warn(`Task with documentId ${taskId} not found for deletion, perhaps already deleted.`);
        return { success: true }; // Consider it a success if it's already gone
    }
    const numericId = findResponse.data[0].id;

    // Step 2: Fetch and delete all comments associated with the task.
    const commentsToDelete = await getCommentsForTask(taskId);
    if (commentsToDelete.length > 0) {
        const deleteCommentPromises = commentsToDelete.map(comment =>
            apiClient(`/task-comments/${comment.documentId}`, { method: 'DELETE' })
        );
        await Promise.all(deleteCommentPromises);
    }

    // Step 3: Delete the task itself using its numeric ID.
    await apiClient(`/tasks/${numericId}`, {
        method: 'DELETE',
    });

    return { success: true };
};

// --- COMMENT SERVICE METHODS ---

export const getCommentsForTask = async (taskDocumentId: string): Promise<TaskComment[]> => {
    const commentFields = ['documentId', 'comment', 'commented_by', 'createdAt'];
    const fieldsQuery = commentFields.map((f, i) => `fields[${i}]=${f}`).join('&');
    const populateQuery = `populate[task][fields][0]=documentId`;
    const filterQuery = `filters[task][documentId][$eq]=${taskDocumentId}`;
    const sortQuery = `sort=createdAt:desc`;
    const queryString = `${fieldsQuery}&${populateQuery}&${filterQuery}&${sortQuery}`;

    const response = await apiClient<StrapiCollectionResponse<any>>('/task-comments', { queryString });
    return response.data.map(strapiCommentToAppComment);
};

export const addCommentToTask = async (taskDocumentId: string, commentText: string): Promise<TaskComment> => {
    const payload = {
        comment: commentText,
        commented_by: Commenter.USER,
        task: taskDocumentId, 
    };
    
    const commentFields = ['documentId', 'comment', 'commented_by', 'createdAt'];
    const fieldsQuery = commentFields.map((f, i) => `fields[${i}]=${f}`).join('&');
    const populateQuery = `populate[task][fields][0]=documentId`;
    const baseCommentQuery = `${fieldsQuery}&${populateQuery}`;

    const response = await apiClient<StrapiSingleResponse<any>>('/task-comments', {
        method: 'POST',
        body: JSON.stringify(payload),
        queryString: baseCommentQuery
    });
    return strapiCommentToAppComment(response.data);
};
