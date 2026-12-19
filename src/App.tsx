import { useEffect, useState } from 'react';
import { GalleryContainer } from './components/gallery/GalleryContainer';
import { DetailModal } from './components/detail-modal/DetailModal';
import { InputForm } from './components/input-form/InputForm';
import { Modal } from './components/ui/Modal';
import { Button } from './components/ui/Button';
import { useUIStore } from './hooks/useUIStore';
import { useDetailStore } from './hooks/useDetailStore';
import { useGalleryStore } from './hooks/useGalleryStore';
import { useComponentHandlers } from './hooks/useComponentHandlers';
import './App.css';

function ThemeToggle() {
  const { theme, toggleTheme } = useUIStore();

  return (
    <button className="theme-toggle" onClick={toggleTheme}>
      {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
    </button>
  );
}

function AppContent() {
  const { theme } = useUIStore();
  const { isOpen, selectedComponentId, closeModal } = useDetailStore();
  const { components } = useGalleryStore();
  const { addComponent } = useComponentHandlers();
  const [showInputModal, setShowInputModal] = useState(false);

  const selectedComponent = selectedComponentId
    ? components.find(c => c.id === selectedComponentId) || null
    : null;

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const handleFormSubmit = (formData: any) => {
    const newComponent = {
      ...formData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addComponent(newComponent);
    setShowInputModal(false);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>UI Component Gallery</h1>
        <div className="header-actions">
          <Button
            onClick={() => setShowInputModal(true)}
            variant="primary"
            size="md"
          >
            Add New Component
          </Button>
          <ThemeToggle />
        </div>
      </header>
      <main className="app-main">
        <GalleryContainer />
        <Modal
          isOpen={showInputModal}
          onClose={() => setShowInputModal(false)}
          title="Add New Component"
          size="lg"
        >
          <InputForm onSubmit={handleFormSubmit} />
        </Modal>
        <DetailModal isOpen={isOpen} onClose={closeModal} component={selectedComponent} />
      </main>
      <footer className="app-footer">
        <p>
          Built with React + TypeScript + Zustand | Phase 4 Complete
        </p>
      </footer>
    </div>
  );
}

export function App() {
  return <AppContent />;
}
