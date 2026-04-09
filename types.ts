
// --- Auth & User ---
export interface User {
    userId: string;
    documentId: string;
    email: string;
    name: string;
    plan: string;
    tokenBalance: number;
    serviceUsage: Record<string, number>;
    companyProfile?: CompanyProfile;
    companies: UserCompany[];
    activeCompanyDocumentId: string | null;
    isLoggedIn: boolean;
    isGaConnected: boolean;
}

export interface UserCompany {
    documentId: string;
    name: string;
    logoUrl?: string;
    role: AccessRole;
}

export enum AccessRole {
    EDITOR = 'Editor',
    READER = 'Reader',
    ADMIN = 'Admin'
}

// --- Company ---
export interface CompanyProfile {
    documentId: string;
    name: string;
    industry: string;
    website: string;
    description: string;
    contactName: string;
    contactEmail: string;
    targetAudience: string;
    communicationStyle: string;
    authorizedChannels: string[];
    logoUrl?: string;
    isGaConnected: boolean;
    isGcalConnected: boolean;
}

export interface CompanyDocument {
    documentId: string;
    name: string;
    category: DocumentCategory;
    status: DocumentStatus;
    submittedDate: string;
    url: string;
}

export enum DocumentCategory {
    BRAND_GUIDE = 'Guía de Marca',
    PRODUCT_SHEET = 'Ficha de Producto',
    PAST_CONTENT = 'Contenido Histórico',
    STRATEGY_DOC = 'Documento Estratégico'
}

export enum DocumentStatus {
    PROCESSED = 'Procesado',
    UPDATED = 'Actualizado',
    ERROR = 'Error',
    ARCHIVED = 'Archivado'
}

// --- Services & Pricing ---
export interface PricingPlan {
    id: string;
    name: PlanTier;
    price: string;
    pricePeriod: string;
    description: string;
    features: string[];
    isMostPopular: boolean;
    monthlyTokens: number;
    limits: Record<string, number>;
}

export enum PlanTier {
    PRO = 'PRO',
    SMALL_BUSINESS = 'SMALL_BUSINESS',
    LARGE_COMPANY = 'LARGE_COMPANY'
}

export interface Service {
    id: ServiceId;
    title: string;
    description: string;
    tokenCost: number;
    isComingSoon?: boolean;
}

export enum ServiceId {
    NEW_CAMPAIGN = 'new_campaign',
    ORIGINAL_POSTS = 'original_posts',
    MULTIMEDIA = 'multimedia',
    IMAGE_KITS = 'image_kits'
}

// --- Campaigns ---
export interface Campaign {
    id: string;
    documentId: string;
    name: string;
    description: string;
    keyObjectives: string;
    proposalMarkdown: string;
    campaignImage: string;
    recommendedHashtags: string[];
    startDate: string;
    endDate: string;
    generalPlan: string;
    status: CampaignStatus;
    weeklyGrids: WeeklyGrid[];
    rating: number;
    totalEngagement: number;
    channels: string[];
    targetAudience: string;
    tasks: Task[];
    googleAnalytics: GoogleAnalyticsConfig;
    analyticsData?: CampaignAnalytics | null;
    userRole: AccessRole;
    metrics?: CampaignMetrics;
}

export enum CampaignStatus {
    CREATED = 'CREATED',
    REQUEST_CHANGES = 'REQUEST_CHANGES',
    APPROVED = 'APPROVED',
    IN_PROGRESS = 'IN_PROGRESS',
    FINISHED = 'FINISHED',
    CANCELED = 'CANCELED'
}

export interface GoogleAnalyticsConfig {
    isLinked: boolean;
    propertyId?: string;
    propertyName?: string;
    conversionEvent?: string;
    campaignBudget?: number;
}

export interface CampaignAnalytics {
    lastUpdated: string;
    totalUsers: number;
    sessions: number;
    engagementRate: number;
    conversions: number;
    costPerConversion: number;
    sessionsBySourceMedium: { sourceMedium: string; sessions: number }[];
    dailySessions: { date: string; sessions: number }[];
}

export interface CampaignMetrics {
    activeUsers: number;
    historicalCtr: number;
    bounceRate: number;
    retentionRate: number;
    conversionRate: number;
    averageTicket: number;
    contentQualityMin: number;
    contentQualityMax: number;
    feedCompetition: number;
    seasonalityFactor: number;
    influencerImpact: number;
}

// --- Content Grid ---
export interface WeeklyGrid {
    id: string;
    status: WeeklyGridStatus;
    publicationFrequency: number;
    estimatedEngagement: number;
    publicationStartDate: string;
    publicationEndDate: string;
    hashtags: string;
    goal: string;
    highlightFormats: string[];
    communicationTone: string;
    channels: string[];
    posts: DailyPost[];
}

export enum WeeklyGridStatus {
    PENDING = 'pending',
    APPROVED = 'approved',
    IN_PROGRESS = 'in-progress',
    COMPLETED = 'completed'
}

export interface DailyPost {
    id: string;
    documentId: string;
    publicationDate: string;
    message: string;
    message_language?: string;
    media?: any;
    channel: string;
    imageUrl?: string;
    videoUrl?: string;
    videoThumbnailUrl?: string;
    imagePrompt?: string;
    videoPrompt?: string;
}

// --- Tasks ---
export interface Task {
    id: string;
    title: string;
    description?: string;
    status: TaskStatus;
    origin: TaskOrigin;
    assignedTo: TaskAssignee;
    dueDate?: string;
    campaignDocumentId?: string;
    campaignName?: string;
    companyDocumentId?: string;
    createdAt?: string;
    lastUpdated?: string;
}

export enum TaskStatus {
    TODO = 'TODO',
    IN_PROGRESS = 'IN_PROGRESS',
    REVIEW = 'REVIEW',
    DONE = 'DONE'
}

export enum TaskOrigin {
    AUTOMA = 'AUTOMA',
    USER = 'USER'
}

export enum TaskAssignee {
    AUTOMA = 'AUTOMA',
    USER = 'USER'
}

export interface TaskComment {
    id: string;
    documentId: string;
    comment: string;
    commentedBy: Commenter;
    createdAt: string;
    taskDocumentId: string;
}

export enum Commenter {
    AUTOMA = 'AUTOMA',
    USER = 'USER'
}

// --- Notifications ---
export interface Notification {
    id: string;
    documentId: string;
    companyDocumentId: string;
    campaignDocumentId?: string;
    text: string;
    status: NotificationStatus;
    entity: string;
    createdAt: string;
}

export enum NotificationStatus {
    NEW = 'new',
    READ = 'read',
    ARCHIVED = 'archived'
}

// --- Media ---
export interface ImageAsset {
    id: string;
    url: string;
    alt: string;
    campaignDocumentId: string;
    campaignName?: string | null;
    createdAt: string;
}

export interface VideoAsset {
    id: string;
    thumbnailUrl: string;
    title: string;
    duration: string;
    campaignDocumentId: string;
    campaignName?: string | null;
}

export interface AudioAsset {
    id: string;
    title: string;
    duration: string;
    artist: string;
    campaignDocumentId: string;
    campaignName?: string | null;
}

// --- SEO ---
export interface SeoProperty {
    id: string;
    name: string;
    url: string;
    type: SeoPropertyType;
    description?: string;
    status: SeoPropertyStatus;
    lastScraped?: string;
    pagesScraped?: number;
    scrapeDuration?: string;
    // New Fields
    conversionGoals?: string;
    targetKeywords?: string[];
    competitors?: string[];
}

export type SeoPropertyType = 'Sitio Corporativo' | 'Blog' | 'Landing Page' | 'Página de Producto';
export type SeoPropertyStatus = 'Conectado' | 'Sin Datos' | 'Error en Scrapping';

export interface KpiMetric {
    value: number | string;
    delta: number;
    sparkline: number[];
    miniInsight: string;
}

// --- Workflows ---
export interface WorkflowNode {
    id: string;
    type: string;
    position: { x: number; y: number };
    data: any;
    status?: 'idle' | 'running' | 'success' | 'error';
}

export interface WorkflowEdge {
    id: string;
    source: string;
    sourceHandle: string;
    target: string;
    targetHandle: string;
}

export interface ApiWorkflowNode {
    id: number;
    documentId: string;
    node_type: string;
    node_version: string;
    description: string;
    display_name: string;
    icon?: string;
    is_trigger: boolean;
    group?: ApiWorkflowNodeGroup;
    createdAt: string;
    updatedAt: string;
    inputs: any[];
    outputs: any[];
    parameters: WorkflowNodeParameter[];
}

export interface ApiWorkflowNodeGroup {
    id: number;
    documentId: string;
    name: string;
    description?: string;
    active: boolean;
    position: number;
    parent?: any;
    createdAt: string;
    updatedAt: string;
}

export interface WorkflowNodeParameter {
    id: number;
    name: string;
    display_name: string;
    type: 'string' | 'number' | 'boolean' | 'enumeration' | 'json' | 'longtext' | 'integer' | 'float' | 'decimal' | 'richtext';
    default?: any;
    required: boolean;
    options?: string[];
}

// --- Monte Carlo / Simulation ---
export type SocialNetwork = 'INSTAGRAM' | 'X' | 'LINKEDIN' | 'FACEBOOK';
export type Language = 'ES' | 'EN';

export enum SimulationStatus {
    IDLE = 'IDLE',
    RUNNING = 'RUNNING',
    PAUSED = 'PAUSED'
}

export interface InputMetrics {
    activeUsers: number;
    ctr: number;
    cpm: number;
    bounceRate: number;
    avgSessionDuration: number;
    pagesPerSession: number;
    conversionRate: number;
    averageTicket: number;
    minQuality: number;
    maxQuality: number;
    brandLoyalty: number;
    feedCompetition: number;
    retentionRate: number;
    seasonality: number;
    influencerImpact: number;
}

export interface NetworkConfig {
    name: string;
    label: string;
    postTerm: string;
    color: string;
    hexColor: string;
    frequencyTolerance: number;
    viralityVolatility: number;
    qualityWeight: number;
    optimalRangeBias: number;
    decayRate: number;
    maxPostsRange: number;
}

export interface SimulationDataPoint {
    postsPerWeek: number;
    projectedRevenue: number;
    viralityFactor: number;
    usedQuality: number;
    id: number;
}

export interface SimulationStats {
    totalSimulations: number;
    bestPostCount: number;
    maxRevenue: number;
    aggregatedData: Record<number, { sum: number; count: number; avg: number }>;
}

export interface SimulationSnapshot {
    id: string;
    timestamp: number;
    metrics: InputMetrics;
    config: NetworkConfig;
    stats: SimulationStats;
}

// --- Chat ---
export interface ChatMessage {
    id: string;
    text: string;
    sender: 'user' | 'bot';
    timestamp: Date;
    isTyping?: boolean;
}

// --- Google Analytics ---
export interface GoogleAnalyticsAccount {
    id: string;
    displayName: string;
}

export interface GoogleAnalyticsProperty {
    id: string;
    displayName: string;
    accountId: string;
}

export interface GoogleAnalyticsConversionEvent {
    id: string;
    eventName: string;
    propertyId: string;
}

// --- Navigation ---
export type View = 'dashboard' | 'campaignsList' | 'campaignDetail' | 'tasks' | 'myCompany' | 'myProfile' | 'mediaResources' | 'seoDashboard' | 'workflows' | 'monteCarlo' | 'requestService';
