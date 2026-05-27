import { useState } from 'react';
import { AppProvider } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { KanbanBoard } from './components/KanbanBoard';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { SprintReports } from './components/SprintReports';
import { ActivityTimeline } from './components/ActivityTimeline';

function AppContent() {
  const [currentTab, setCurrentTab] = useState('kanban');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Determine topbar title based on active tab
  const getPageTitle = () => {
    switch (currentTab) {
      case 'kanban': return 'Workspace Kanban Board';
      case 'analytics': return 'Performance & Analytics';
      case 'sprints': return 'Sprint Velocity & Planning';
      case 'timeline': return 'Activity Timeline Log';
      default: return 'FlowTrack Workspace';
    }
  };

  // Render view
  const renderView = () => {
    switch (currentTab) {
      case 'kanban':
        return <KanbanBoard />;
      case 'analytics':
        return <AnalyticsDashboard />;
      case 'sprints':
        return <SprintReports />;
      case 'timeline':
        return <ActivityTimeline />;
      default:
        return <KanbanBoard />;
    }
  };

  return (
    <div className={`app-container ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Glow Orbs Background */}
      <div className="bg-glow-container">
        <div className="glow-orb-1" />
        <div className="glow-orb-2" />
      </div>

      {/* Sidebar Navigation */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
      />

      {/* Main Workspace Area */}
      <div className="main-content">
        <Topbar title={getPageTitle()} />
        <main className="content-pane">
          {renderView()}
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
