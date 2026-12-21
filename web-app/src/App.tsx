import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ProgressProvider } from './store/progressStore';
import { ARCS, getArcById } from './data/arcs';
import { ArcId } from './types/dojo';
import { TopNav } from './components/layout/TopNav';
import { GlobalSearchDrawer } from './components/layout/GlobalSearchDrawer';
import { JiraiyaHUD } from './components/jiraiya/JiraiyaHUD';
import { MountMyobokuMap } from './components/three/MountMyobokuMap';
import { ArcModuleView } from './components/arc/ArcModuleView';
import { ProfileView } from './components/profile/ProfileView';
import { FoundationsView } from './components/foundations/FoundationsView';

type AppView = 'map' | 'arc' | 'profile' | 'foundations';

const ScrollUnfurlCurtain: React.FC<{ active: boolean; title: string; color: string }> = ({
  active,
  title,
  color,
}) => (
  <AnimatePresence>
    {active && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16 }}
        className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 backdrop-blur-[2px]"
      >
        <motion.div
          initial={{ scaleX: 0.08, scaleY: 0.72, opacity: 0 }}
          animate={{ scaleX: 1, scaleY: 1, opacity: 1 }}
          exit={{ scaleX: 1.04, scaleY: 0.04, opacity: 0 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center overflow-hidden rounded-2xl border-[4px] border-[#0F172A] bg-[#FEF3C7] shadow-comic-lg"
        >
          <span className="h-28 w-5 border-r-[3px] border-[#0F172A] bg-[#B45309]" />
          <div className="px-10 py-6 text-center">
            <div className="font-mono text-xs font-extrabold uppercase tracking-widest" style={{ color }}>
              UNSEALING SCROLL...
            </div>
            <div className="mt-1 font-comic text-4xl text-[#0F172A]">{title}</div>
          </div>
          <span className="h-28 w-5 border-l-[3px] border-[#0F172A] bg-[#B45309]" />
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

const DojoShell: React.FC = () => {
  const [view, setView] = useState<AppView>('map');
  const [activeArcId, setActiveArcId] = useState<ArcId>(ARCS[0].id);
  const [foundationTopicId, setFoundationTopicId] = useState<string | undefined>(undefined);
  const [searchOpen, setSearchOpen] = useState(false);
  const [unfurling, setUnfurling] = useState<{ title: string; color: string } | null>(null);

  const activeArc = getArcById(activeArcId) || ARCS[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const enterArc = (id: ArcId) => {
    const target = getArcById(id) || ARCS[0];
    setUnfurling({ title: `ARC 0${target.number}: ${target.title}`, color: target.themeColor });
    window.setTimeout(() => {
      setActiveArcId(id);
      setView('arc');
    }, 240);
    window.setTimeout(() => setUnfurling(null), 580);
  };

  return (
    <div className="comic-paper-bg min-h-screen w-full overflow-x-clip text-[#0F172A]">
      <TopNav
        currentView={view}
        activeArcTitle={activeArc.title}
        onGoHome={() => setView('map')}
        onOpenFoundations={() => setView('foundations')}
        onOpenProfile={() => setView('profile')}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <AnimatePresence mode="wait">
        {view === 'map' && (
          <motion.div
            key="view-map"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <MountMyobokuMap onEnterArc={enterArc} />
          </motion.div>
        )}

        {view === 'arc' && (
          <motion.div
            key={`view-arc-${activeArc.id}`}
            initial={{ opacity: 0, y: 20, scaleY: 0.98 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'top center' }}
          >
            <ArcModuleView
              arc={activeArc}
              onBack={() => setView('map')}
              onSelectArc={enterArc}
            />
          </motion.div>
        )}

        {view === 'profile' && (
          <motion.div
            key="view-profile"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <ProfileView onSelectArc={enterArc} />
          </motion.div>
        )}

        {view === 'foundations' && (
          <motion.div
            key="view-foundations"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <FoundationsView
              onBack={() => setView('map')}
              initialTopicId={foundationTopicId}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <ScrollUnfurlCurtain
        active={unfurling !== null}
        title={unfurling?.title || ''}
        color={unfurling?.color || '#0284C7'}
      />

      <GlobalSearchDrawer
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectArc={enterArc}
        onSelectFoundation={(id) => {
          setFoundationTopicId(id);
          setView('foundations');
        }}
      />

      <JiraiyaHUD />
    </div>
  );
};

export const App: React.FC = () => (
  <ProgressProvider>
    <DojoShell />
  </ProgressProvider>
);

export default App;
