import React, { createContext, useContext, useState } from 'react';
import { storage } from '../storage/mmkvStorage';

interface FontScaleContextType {
  fontScale:    number;
  setFontScale: (val: number) => void;
}

const FontScaleContext = createContext<FontScaleContextType>({
  fontScale:    1.0,
  setFontScale: () => {},
});

export function FontScaleProvider({ children }: { children: React.ReactNode }) {
  const stored = storage.getString('medlog_font_scale');
  const [fontScale, setFontScaleState] = useState(stored ? parseFloat(stored) : 1.0);

  function setFontScale(val: number) {
    setFontScaleState(val);
    storage.set('medlog_font_scale', String(val));
  }

  return (
    <FontScaleContext.Provider value={{ fontScale, setFontScale }}>
      {children}
    </FontScaleContext.Provider>
  );
}

export const useFontScale = () => useContext(FontScaleContext);
