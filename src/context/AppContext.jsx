import { createContext, useContext, useEffect, useState } from 'react';
import { loadSettings, saveSettings } from '../lib/storage';
import { DEFAULT_CONFIG } from '../config';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [settings, setSettingsState] = useState(() => ({
    rapidTimerSec: DEFAULT_CONFIG.rapidFire.perQuestionSec,
    darkMode: false,
    ...loadSettings(),
  }));

  const setSettings = (patch) => {
    setSettingsState((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode);
  }, [settings.darkMode]);

  return (
    <AppContext.Provider value={{ settings, setSettings }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);