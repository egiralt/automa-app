
import React, { useState, useEffect } from 'react';
import LoggedInLayout from './components/LoggedInLayout';
import InternalDashboard from './components/InternalDashboard';
import RequestService from './components/RequestService';
import CampaignsList from './components/CampaignsList';
import CampaignDetail from './components/CampaignDetail';
import TasksView from './components/TasksView';
import MyCompany from './components/MyCompany';
import MyProfile from './components/MyProfile';
import MediaResources from './components/MediaResources';
import SeoDashboard from './components/seo/SeoDashboard';
import WorkflowEditor from './components/workflow/WorkflowEditor';
import MonteCarloTool from './components/montecarlo/MonteCarloTool';
import Header from './components/Header'; 
import CreateCompanyModal from './components/CreateCompanyModal'; 
import { User, Campaign, View, ServiceId, CampaignStatus, Task, CompanyProfile, CompanyDocument, SeoProperty, AccessRole, Notification, NotificationStatus } from './types';
import { authService, AuthResponse } from './services/authService';
import * as campaignService from './services/campaignService';
import * as taskService from './services/taskService';
import * as requestService from './services/requestService';
import * as notificationService from './services/notificationService';
import * as companyService from './services/companyService';
import * as seoService from './services/seoService';
import ChatFab from './components/ChatFab';
import Chatbot from './components/Chatbot';
import ToastContainer from './components/ToastContainer';
import * as chatService from './services/chatService';
import { TooltipProvider } from './components/TooltipSystem';
import { ThemeProvider } from './context/ThemeContext';

interface AppProps {
  onLogout: () => void;
}

const App: React.FC<AppProps> = ({ onLogout }) => {
  // Initialize user from local storage if available to prevent flash of login screen
  const [user, setUser] = useState<User | null>(authService.getUser());
  const [currentView, setCurrentView] = useState<View>('dashboard');
  
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{ id: string, text: string, sender: 'user' | 'bot', timestamp: Date, isTyping?: boolean }[]>([
      { id: '1', text: '¡Hola! Soy Automa, tu asistente de IA. ¿En qué puedo ayudarte hoy con tu marketing?', sender: 'bot', timestamp: new Date() }
  ]);
  const [toasts, setToasts] = useState<{ id: string, message: string }[]>([]);
  
  // Company & Global Modals State
  const [isCreateCompanyModalOpen, setIsCreateCompanyModalOpen] = useState(false);
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile | null>(null);
  const [companyDocuments, setCompanyDocuments] = useState<CompanyDocument[]>([]);
  
  // SEO State
  const [seoProperties, setSeoProperties] = useState<SeoProperty[]>([]);
  const [selectedSeoPropertyId, setSelectedSeoPropertyId] = useState<string | null>(null);
  const [isLoadingSeoProperties, setIsLoadingSeoProperties] = useState(false);

  // --- DATA LOADING LOGIC ---
  const loadCompanyData = async (companyId: string) => {
      try {
          // 1. Fetch Company Profile
          const profile = await companyService.getCompanyProfile(companyId);
          setCompanyProfile(profile);
          
          // Update user state with current company info context
          setUser(prev => prev ? ({ ...prev, companyProfile: profile, isGaConnected: profile.isGaConnected || false }) : null);

          // 2. Fetch Campaigns
          const campaignsData = await campaignService.getCampaigns(companyId, 1, 100);
          setCampaigns(campaignsData.campaigns);

          // 3. Fetch Tasks
          const tasksData = await taskService.getTasksForCompany(companyId);
          setTasks(tasksData);

          // 4. Fetch Notifications
          const notifsData = await notificationService.getNotifications(companyId, 1, 20);
          setNotifications(notifsData.notifications);
          
          // 5. Fetch SEO Properties
          setIsLoadingSeoProperties(true);
          const seoProps = await seoService.getSeoProperties(companyId);
          setSeoProperties(seoProps);
          if(seoProps.length > 0 && !selectedSeoPropertyId) {
              setSelectedSeoPropertyId(seoProps[0].id);
          }
          setIsLoadingSeoProperties(false);

      } catch (error) {
          console.error("Error loading company data:", error);
          addToast("Error cargando datos de la empresa. Verifique su conexión.");
      }
  };

  // Initial Load / Auth Check
  useEffect(() => {
      const init = async () => {
          const currentUser = authService.getUser();
          if (currentUser) {
              // Try to refresh user data from server to get latest tokens/companies
              try {
                  const refreshedUser = await authService.refreshUser();
                  if (refreshedUser) {
                      setUser(refreshedUser);
                      if (refreshedUser.activeCompanyDocumentId) {
                          await loadCompanyData(refreshedUser.activeCompanyDocumentId);
                      }
                  } else {
                      // Token might be invalid
                      // authService.logout(); 
                      // onLogout();
                  }
              } catch (e) {
                  console.error("Failed to refresh session", e);
              }
          } else {
              // Not authenticated
              onLogout(); 
          }
      };
      init();
  }, []);

  // Reload data when active company changes
  useEffect(() => {
      if (user?.activeCompanyDocumentId) {
          loadCompanyData(user.activeCompanyDocumentId);
      }
  }, [user?.activeCompanyDocumentId]);


  const addToast = (message: string) => {
      const id = Date.now().toString();
      setToasts(prev => [...prev, { id, message }]);
  };

  const removeToast = (id: string) => {
      setToasts(prev => prev.filter(t => t.id !== id));
  };

  // --- HEADER & GLOBAL HANDLERS ---
  const handleSwitchCompany = async (companyDocumentId: string) => {
      if (!user) return;
      setUser(prev => prev ? ({ ...prev, activeCompanyDocumentId: companyDocumentId }) : null);
      // The useEffect will trigger data reload based on activeCompanyDocumentId change
  };

  const handleCreateCompany = async (companyData: Partial<CompanyProfile>) => {
      if (!user) return;
      try {
          const newProfile = await companyService.createCompany(user.documentId, companyData);
          const newUserCompanies = await companyService.getCompaniesForUser(user.documentId);
          
          setUser(prev => prev ? ({
              ...prev,
              companies: newUserCompanies,
              activeCompanyDocumentId: newProfile.documentId || prev.activeCompanyDocumentId
          }) : null);
          
          setIsCreateCompanyModalOpen(false);
          addToast("Empresa creada exitosamente.");
          
          // If switched to new company immediately
          if (newProfile.documentId) {
             loadCompanyData(newProfile.documentId);
          }

      } catch (error) {
          console.error("Error creating company:", error);
          addToast("Error al crear la empresa.");
      }
  };

  const handleNotificationMarkAsRead = async (id: string) => {
      if (!user?.activeCompanyDocumentId) return;
      await notificationService.markAsRead(user.activeCompanyDocumentId, id);
      setNotifications(prev => prev.map(n => n.documentId === id ? { ...n, status: NotificationStatus.READ } : n));
  };

  const handleNotificationArchive = async (id: string) => {
      if (!user?.activeCompanyDocumentId) return;
      await notificationService.archiveNotification(user.activeCompanyDocumentId, id);
      setNotifications(prev => prev.filter(n => n.documentId !== id));
  };

  const handleMarkAllNotificationsAsRead = async () => {
      setNotifications(prev => prev.map(n => ({ ...n, status: NotificationStatus.READ })));
      // In real app: implement bulk update endpoint
  };

  const handleArchiveAllReadNotifications = async () => {
      setNotifications(prev => prev.filter(n => n.status === NotificationStatus.NEW));
      // In real app: implement bulk archive endpoint
  };


  // --- NAVIGATION HANDLERS ---
  const handleNavigateToDashboard = () => setCurrentView('dashboard');
  const handleNavigateToCampaignsList = () => setCurrentView('campaignsList');
  const handleNavigateToTasks = () => setCurrentView('tasks');
  const handleNavigateToMyCompany = () => setCurrentView('myCompany');
  const handleNavigateToMyProfile = () => setCurrentView('myProfile');
  const handleNavigateToMediaResources = () => setCurrentView('mediaResources');
  const handleNavigateToSeoDashboard = () => setCurrentView('seoDashboard');
  const handleNavigateToWorkflows = () => setCurrentView('workflows');
  const handleNavigateToMonteCarlo = () => setCurrentView('monteCarlo');
  const handleNavigateToRequestService = (serviceId?: ServiceId) => setCurrentView('requestService');

  const handleViewCampaign = (id: string) => {
      setSelectedCampaignId(id);
      setCurrentView('campaignDetail');
  };

  const handleRequestService = async (serviceId: ServiceId) => {
      if (!user) return;
      try {
          await requestService.requestNewService(user, serviceId);
          addToast("Servicio solicitado con éxito.");
      } catch (error) {
          console.error(error);
          addToast("Error al solicitar servicio.");
      }
  };

  // --- CAMPAIGN HANDLERS ---
  const handleUpdateCampaignStatus = async (id: string, status: CampaignStatus, note?: string) => {
      try {
          const updatedCampaign = await campaignService.updateCampaignStatus(id, status, note);
          setCampaigns(prev => prev.map(c => c.documentId === id ? updatedCampaign : c));
          addToast(`Campaña ${status === CampaignStatus.IN_PROGRESS ? 'activada' : 'actualizada'}.`);
      } catch (e) { addToast("Error actualizando estado de campaña."); }
  };

  const handleArchiveCampaign = async (id: string) => {
      if(!user?.activeCompanyDocumentId) return;
      await campaignService.archiveCampaign(user.activeCompanyDocumentId, id);
      setCampaigns(prev => prev.filter(c => c.documentId !== id));
      addToast("Campaña archivada.");
  };

  const handleRateCampaign = async (id: string, rating: number) => {
      await campaignService.rateCampaign(id, rating);
      setCampaigns(prev => prev.map(c => c.documentId === id ? { ...c, rating } : c));
  };

  const handleSaveGaConfig = async (campaignId: string, config: any) => {
      await campaignService.saveCampaignAnalyticsConfig(campaignId, config);
      setCampaigns(prev => prev.map(c => c.documentId === campaignId ? { ...c, googleAnalytics: { ...c.googleAnalytics, ...config, isLinked: true } } : c));
      addToast("Configuración de Analytics guardada.");
  };

  // --- TASK HANDLERS ---
  const handleAddTask = async (newTaskData: any) => {
      if(!user?.activeCompanyDocumentId) return;
      try {
          const newTask = await taskService.createTask({ ...newTaskData, companyDocumentId: user.activeCompanyDocumentId });
          setTasks(prev => [...prev, newTask]);
          addToast("Tarea creada.");
      } catch(e) { addToast("Error creando tarea."); }
  };

  const handleUpdateTask = async (taskId: string, updates: any) => {
      try {
          const updated = await taskService.updateTask(taskId, updates);
          setTasks(prev => prev.map(t => t.id === taskId ? updated : t));
      } catch(e) { console.error(e); }
  };

  const handleDeleteTask = async (taskId: string) => {
      try {
          await taskService.deleteTask(taskId);
          setTasks(prev => prev.filter(t => t.id !== taskId));
          addToast("Tarea eliminada.");
      } catch(e) { addToast("Error eliminando tarea."); }
  };

  // --- COMPANY HANDLERS ---
  const handleUpdateProfile = async (updatedProfile: CompanyProfile) => {
      if(!user?.activeCompanyDocumentId) return;
      const newProfile = await companyService.updateCompanyProfile(user.activeCompanyDocumentId, updatedProfile);
      setCompanyProfile(newProfile);
      addToast("Perfil de empresa actualizado.");
  };

  const handleUpdateLogo = async (file: File) => {
      if(!user?.activeCompanyDocumentId) return;
      try {
        const newProfile = await companyService.updateCompanyLogo(user.activeCompanyDocumentId, file);
        setCompanyProfile(newProfile);
        addToast("Logo actualizado.");
      } catch (error) {
        addToast("Error al subir el logo.");
      }
  };

  const handleDeleteLogo = async () => {
      if(!user?.activeCompanyDocumentId) return;
      const newProfile = await companyService.deleteCompanyLogo(user.activeCompanyDocumentId);
      setCompanyProfile(newProfile);
      addToast("Logo eliminado.");
  };

  // --- SEO HANDLERS ---
  const handleAddSeoProperty = async (propertyData: any) => {
      if(!user?.activeCompanyDocumentId) return;
      const newProp = await seoService.addSeoProperty(user.activeCompanyDocumentId, propertyData);
      setSeoProperties(prev => [...prev, newProp]);
      addToast("Propiedad añadida.");
  };

  const handleDeleteSeoProperty = async (id: string) => {
      await seoService.deleteSeoProperty(id);
      setSeoProperties(prev => prev.filter(p => p.id !== id));
      if(selectedSeoPropertyId === id) setSelectedSeoPropertyId(null);
      addToast("Propiedad eliminada.");
  };

  // --- CHAT HANDLER ---
  const handleSendMessage = async (text: string) => {
      const userMsg = { id: Date.now().toString(), text, sender: 'user' as const, timestamp: new Date() };
      setChatMessages(prev => [...prev, userMsg]);
      
      const typingMsgId = (Date.now() + 1).toString();
      setChatMessages(prev => [...prev, { id: typingMsgId, text: '', sender: 'bot', timestamp: new Date(), isTyping: true }]);

      try {
          if (!user) throw new Error("No user session");
          const responseText = await chatService.sendMessageToBot('session-1', text, user.activeCompanyDocumentId || '', user.userId);
          setChatMessages(prev => prev.map(msg => msg.id === typingMsgId ? { ...msg, text: responseText, isTyping: false } : msg));
      } catch (error) {
          setChatMessages(prev => prev.map(msg => msg.id === typingMsgId ? { ...msg, text: "Lo siento, hubo un error al conectar con el agente.", isTyping: false } : msg));
      }
  };

  const selectedCampaign = campaigns.find(c => c.documentId === selectedCampaignId);
  const unreadNotifications = notifications.filter(n => n.status === NotificationStatus.NEW).length;

  if (!user) {
      return <div className="flex items-center justify-center h-screen bg-slate-50 dark:bg-slate-950 text-emerald-600 dark:text-emerald-500 font-mono animate-pulse">Inicializando Sistema...</div>;
  }

  return (
    <ThemeProvider>
      <TooltipProvider>
        <div className="font-mono text-slate-700 dark:text-slate-300 min-h-screen flex flex-col relative bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
          
          <ToastContainer toasts={toasts} onDismiss={removeToast} />
          
          <Header 
            user={user}
            onLoginClick={() => {}} 
            onLogoutClick={onLogout}
            onLogoClick={handleNavigateToDashboard}
            onServicesClick={() => handleNavigateToRequestService(ServiceId.NEW_CAMPAIGN)}
            onNavClick={(section) => console.log('Nav to', section)}
            onNavigateToMyProfile={handleNavigateToMyProfile}
            onNavigateToRequestService={() => handleNavigateToRequestService(ServiceId.NEW_CAMPAIGN)}
            notifications={notifications}
            unreadCount={unreadNotifications}
            hasMoreNotifications={false}
            onLoadMoreNotifications={() => {}}
            onMarkAsRead={handleNotificationMarkAsRead}
            onArchiveNotification={handleNotificationArchive}
            onMarkAllNewAsRead={handleMarkAllNotificationsAsRead}
            onArchiveAllRead={handleArchiveAllReadNotifications}
            onSwitchCompany={handleSwitchCompany}
            onCreateCompany={() => setIsCreateCompanyModalOpen(true)}
          />

          <LoggedInLayout
            user={user}
            currentView={currentView}
            onNavigateToDashboard={handleNavigateToDashboard}
            onNavigateToCampaignsList={handleNavigateToCampaignsList}
            onNavigateToTasks={handleNavigateToTasks}
            onNavigateToMyCompany={handleNavigateToMyCompany}
            onNavigateToMyProfile={handleNavigateToMyProfile}
            onNavigateToMediaResources={handleNavigateToMediaResources}
            onNavigateToSeoDashboard={handleNavigateToSeoDashboard}
            onNavigateToWorkflows={handleNavigateToWorkflows}
            onNavigateToMonteCarlo={handleNavigateToMonteCarlo}
          >
            {currentView === 'dashboard' && (
                <InternalDashboard 
                    user={user} 
                    campaigns={campaigns}
                    onNavigateToRequestService={() => handleNavigateToRequestService(ServiceId.NEW_CAMPAIGN)}
                    onNavigateToCampaignsList={handleNavigateToCampaignsList}
                    onNavigateToMyCompany={handleNavigateToMyCompany}
                />
            )}
            {currentView === 'campaignsList' && (
                <CampaignsList
                    user={user}
                    campaigns={campaigns}
                    notifications={notifications}
                    onViewCampaign={handleViewCampaign}
                    onArchiveCampaign={handleArchiveCampaign}
                    onUpdateStatus={handleUpdateCampaignStatus}
                />
            )}
            {currentView === 'campaignDetail' && selectedCampaign && (
                <CampaignDetail 
                    campaign={selectedCampaign}
                    user={user}
                    onUpdateStatus={handleUpdateCampaignStatus}
                    onBack={handleNavigateToCampaignsList}
                    onRateCampaign={handleRateCampaign}
                    onSaveGaConfiguration={handleSaveGaConfig}
                />
            )}
            {currentView === 'tasks' && (
                <TasksView
                    user={user}
                    tasks={tasks}
                    campaigns={campaigns}
                    onUpdateTaskStatus={(id, status) => handleUpdateTask(id, { status })}
                    onAddTask={handleAddTask}
                    onUpdateTask={handleUpdateTask}
                    onDeleteTask={handleDeleteTask}
                />
            )}
            {currentView === 'mediaResources' && (
                <MediaResources user={user} campaigns={campaigns} />
            )}
            {currentView === 'myCompany' && companyProfile && (
                <MyCompany 
                    profile={companyProfile}
                    documents={companyDocuments}
                    onUpdateProfile={handleUpdateProfile}
                    onAddDocument={() => {}} 
                    onUpdateDocumentStatus={() => {}} 
                    onUpdateLogo={handleUpdateLogo}
                    onDeleteLogo={handleDeleteLogo}
                    isGaConnected={user.isGaConnected}
                    onConnectGoogleAnalytics={() => addToast("Conexión GA simulada.")}
                    isGcalConnected={false}
                    onConnectGoogleCalendar={() => addToast("Conexión GCal simulada.")}
                    role={user.companies.find(c => c.documentId === user.activeCompanyDocumentId)?.role}
                />
            )}
            {currentView === 'myProfile' && (
                <MyProfile user={user} onUpdateProfile={(name) => setUser(prev => prev ? ({ ...prev, name }) : null)} />
            )}
            {currentView === 'seoDashboard' && (
                <SeoDashboard 
                    properties={seoProperties}
                    selectedPropertyId={selectedSeoPropertyId}
                    onSelectProperty={setSelectedSeoPropertyId}
                    onAddProperty={handleAddSeoProperty}
                    onDeleteProperty={handleDeleteSeoProperty}
                    companyHasGaConnection={user.isGaConnected}
                    isLoadingProperties={isLoadingSeoProperties}
                />
            )}
            {currentView === 'workflows' && <WorkflowEditor />}
            {currentView === 'monteCarlo' && <MonteCarloTool user={user} />}
            {currentView === 'requestService' && (
                <RequestService user={user} onRequestService={handleRequestService} />
            )}
          </LoggedInLayout>

          {/* Global Chat */}
          <ChatFab onClick={() => setIsChatOpen(true)} />
          {isChatOpen && (
              <Chatbot
                isOpen={isChatOpen}
                onClose={() => setIsChatOpen(false)}
                messages={chatMessages}
                onSendMessage={handleSendMessage}
                onNewConversation={() => setChatMessages([])}
              />
          )}
          
          {/* Create Company Modal */}
          <CreateCompanyModal 
            isOpen={isCreateCompanyModalOpen} 
            onClose={() => setIsCreateCompanyModalOpen(false)} 
            onSubmit={handleCreateCompany}
            isCreating={false} 
          />
        </div>
      </TooltipProvider>
    </ThemeProvider>
  );
};

export default App;
