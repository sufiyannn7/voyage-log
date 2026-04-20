// ─── UIContext — sidebar, modals, dark mode, search, toasts ─────────────────
import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const UIContext = createContext(null);

export function UIProvider({ children }) {
  // Sidebar collapsed/expanded
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Active modal: { type: 'createTrip' | 'editTrip' | 'addActivity' | ..., data: any }
  const [modal, setModal] = useState(null);

  // Search query for trips list
  const [searchQuery, setSearchQuery] = useState('');

  // Filter for trips list
  const [statusFilter, setStatusFilter] = useState('all');

  // Dark / Light mode — persisted in localStorage
  const [darkMode, setDarkMode] = useState(() => {
    const stored = localStorage.getItem('wanderlust_theme');
    return stored ? stored === 'dark' : true; // default: dark
  });

  // Apply theme class to <html> element
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.remove('light');
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    localStorage.setItem('wanderlust_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // ── Actions ────────────────────────────────────────────────────────────────
  const toggleSidebar = useCallback(() => setSidebarOpen(v => !v), []);

  const openModal  = useCallback((type, data = null) => setModal({ type, data }), []);
  const closeModal = useCallback(() => setModal(null), []);

  const toggleDarkMode = useCallback(() => setDarkMode(v => !v), []);

  const clearSearch = useCallback(() => setSearchQuery(''), []);

  const value = {
    sidebarOpen, toggleSidebar,
    modal, openModal, closeModal,
    searchQuery, setSearchQuery, clearSearch,
    statusFilter, setStatusFilter,
    darkMode, toggleDarkMode,
  };

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used within UIProvider');
  return ctx;
}
