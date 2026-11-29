import React, { useRef, useState, useEffect } from 'react';
import { LabProvider, useLab } from './context/LabContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Header } from './components/layout/Header';
import { StatusBar } from './components/layout/StatusBar';
import { LabReportModal } from './components/layout/LabReportModal';
import { ScreenshotModal } from './components/common/ScreenshotModal';
import { ComponentInspectionModal } from './components/common/ComponentInspectionModal';
import { MobileControllerView } from './components/mobile-controller/MobileControllerView';
import { DEFAULT_ROOM_CODE } from './utils/remoteControllerLink';
import { LandingIntroScreen } from './components/layout/LandingIntroScreen';
import { AuthModal } from './components/auth/AuthModal';
import { AdminPortalModal } from './components/auth/AdminPortalModal';
import { Smartphone, Gamepad2, ArrowRight } from 'lucide-react';

import { FlightSimulator } from './components/flight-simulator/FlightSimulator';
import { LabRecordsView } from './components/experiments/LabRecordsView';
import { HardwareWorkbenchView } from './components/workbench/HardwareWorkbenchView';

interface MainSimulationRouterProps {
  onReturnToIntro?: () => void;
}

const MainSimulationRouter: React.FC<MainSimulationRouterProps> = ({ onReturnToIntro }) => {
  const { activeView } = useLab();

  switch (activeView) {
    case 'flight-simulator':
      return <FlightSimulator />;
    case 'lab-records':
      return <LabRecordsView />;
    case 'hardware-workbench':
    case 'dashboard':
    default:
      return <HardwareWorkbenchView onReturnToIntro={onReturnToIntro} />;
  }
};

const LabApp: React.FC = () => {
  const workspaceRef = useRef<HTMLDivElement>(null);
  const { inspectedComponent, closeInspection, openInspection, isOfflineExamMode, activeView, setActiveView } = useLab();
  const { 
    currentUser, 
    isAdmin, 
    isAuthModalOpen, 
    setIsAuthModalOpen, 
    isAdminPortalOpen, 
    setIsAdminPortalOpen 
  } = useAuth();

  // Every page refresh starts fresh at the glowing intro screen as requested!
  const [hasEnteredLab, setHasEnteredLab] = useState<boolean>(false);
  const [authInitialTab, setAuthInitialTab] = useState<'login' | 'register' | 'admin'>('login');

  // Check if opened as dedicated mobile controller (via QR scan or ?mode=controller)
  const [isMobileControllerMode, setIsMobileControllerMode] = useState(false);
  const [controllerRoomCode, setControllerRoomCode] = useState(DEFAULT_ROOM_CODE);
  const [isMobileDevice, setIsMobileDevice] = useState(false);

  useEffect(() => {
    // Check user agent / screen width
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 768;
    setIsMobileDevice(isMobile);

    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'controller') {
      setIsMobileControllerMode(true);
      setControllerRoomCode(params.get('room') || DEFAULT_ROOM_CODE);
    }
  }, []);

  // Strict gated access: User cannot use the platform without active login / signup
  useEffect(() => {
    if (!currentUser) {
      setHasEnteredLab(false);
    }
  }, [currentUser]);

  // If phone opened the controller link, render full-screen handheld remote controller!
  if (isMobileControllerMode) {
    return (
      <MobileControllerView
        roomCode={controllerRoomCode}
        onExit={() => {
          setIsMobileControllerMode(false);
          // Clean URL without reloading
          window.history.replaceState({}, '', window.location.pathname);
        }}
      />
    );
  }

  // EVERY TIME REFRESH: Show the full-screen glowing animated intro page!
  if (!hasEnteredLab) {
    return (
      <>
        <LandingIntroScreen
          onEnterLab={() => {
            if (currentUser) {
              setActiveView('hardware-workbench');
              setHasEnteredLab(true);
            } else {
              setAuthInitialTab('login');
              setIsAuthModalOpen(true);
            }
          }}
          onOpenSignup={() => {
            setAuthInitialTab('register');
            setIsAuthModalOpen(true);
          }}
          onOpenLogin={() => {
            setAuthInitialTab('login');
            setIsAuthModalOpen(true);
          }}
          onOpenAdminLogin={() => {
            setAuthInitialTab('admin');
            setIsAuthModalOpen(true);
          }}
        />

        <AuthModal
          isOpen={isAuthModalOpen}
          initialTab={authInitialTab}
          onClose={() => setIsAuthModalOpen(false)}
          onSuccess={() => {
            setActiveView('hardware-workbench');
            setHasEnteredLab(true);
          }}
        />
      </>
    );
  }

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#040713] text-slate-100 font-sans">
      {/* Top Engineering Nav Header with onReturnToIntro */}
      <Header 
        workspaceRef={workspaceRef} 
        onReturnToIntro={() => setHasEnteredLab(false)} 
      />

      {/* Main Center Area: Active Simulation Canvas */}
      <div className="flex flex-1 overflow-hidden relative">
        <main
          ref={workspaceRef}
          className="flex-1 h-full overflow-hidden relative bg-[#040713]"
        >
          <MainSimulationRouter onReturnToIntro={() => setHasEnteredLab(false)} />
        </main>
      </div>

      {/* Bottom Telemetry Status Bar */}
      <StatusBar />

      {/* Lab Report & Screenshot Modals */}
      <LabReportModal />
      <ScreenshotModal />

      {/* Photorealistic 3D Component Micro-Inspector Modal */}
      <ComponentInspectionModal
        componentName={inspectedComponent}
        onClose={closeInspection}
        onSelectComponent={openInspection}
      />

      {/* Authentication & Admin Management Modals */}
      <AuthModal
        isOpen={isAuthModalOpen}
        initialTab={authInitialTab}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={() => {
          setHasEnteredLab(true);
        }}
      />

      <AdminPortalModal />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <LabProvider>
        <LabApp />
      </LabProvider>
    </AuthProvider>
  );
}
