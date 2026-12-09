// src/hooks/useViewportPreview.js
import { useState, useEffect, useCallback } from "react";
import { loadGoogleFont, GOOGLE_FONTS } from "../utils/fonts";

export const useViewportPreview = () => {
  const [selectedFont, setSelectedFont] = useState("Inter");

  // Cargar fuente cuando cambia
  useEffect(() => {
    const font = GOOGLE_FONTS.find((f) => f.value === selectedFont);
    if (font?.api) {
      loadGoogleFont(font.api).catch(console.error);
    }
  }, [selectedFont]);

  const handleFontChange = useCallback((e) => {
    setSelectedFont(e.target.value);
  }, []);

  const previewStyle = {
    fontFamily:
      selectedFont === "system-ui"
        ? "system-ui, -apple-system, sans-serif"
        : selectedFont,
  };

  return {
    selectedFont,
    fonts: GOOGLE_FONTS,
    previewStyle,
    handleFontChange,
  };
};
