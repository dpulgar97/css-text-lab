// src/hooks/useConverter.js
import { useState, useMemo } from "react";
import {
  convertUnit,
  formatResult,
  UNITS,
  DEFAULT_BASE_FONT_SIZE,
  DEFAULT_VIEWPORT_WIDTH,
  DEFAULT_VIEWPORT_HEIGHT,
} from "../utils/convertions";

export const useConverter = () => {
  const [inputValue, setInputValue] = useState("16");
  const [fromUnit, setFromUnit] = useState("px");
  const [toUnit, setToUnit] = useState("rem");
  const [baseFontSize] = useState(DEFAULT_BASE_FONT_SIZE);

  const [viewportWidth, setViewportWidth] = useState("");
  const [viewportHeight, setViewportHeight] = useState("");

  // Detectar si necesitamos el input de viewport
  const needsViewportInput = useMemo(() => {
    return (
      fromUnit === "vh" ||
      fromUnit === "vw" ||
      toUnit === "vh" ||
      toUnit === "vw"
    );
  }, [fromUnit, toUnit]);

  // Resultado calculado como estado derivado (useMemo en lugar de useState + useEffect)
  const result = useMemo(() => {
    const value = inputValue === "" ? 0 : parseFloat(inputValue);
    const vw = viewportWidth === "" ? DEFAULT_VIEWPORT_WIDTH : parseFloat(viewportWidth);
    const vh = viewportHeight === "" ? DEFAULT_VIEWPORT_HEIGHT : parseFloat(viewportHeight);
    const converted = convertUnit(
      isNaN(value) ? 0 : value,
      fromUnit,
      toUnit,
      baseFontSize,
      isNaN(vw) ? DEFAULT_VIEWPORT_WIDTH : vw,
      isNaN(vh) ? DEFAULT_VIEWPORT_HEIGHT : vh,
    );
    return formatResult(converted);
  }, [inputValue, fromUnit, toUnit, baseFontSize, viewportWidth, viewportHeight]);

  // Handlers
  const handleInputChange = (e) => {
    const value = e.target.value;
    if (value === "" || /^(\d+\.?\d*|\.\d*)$/.test(value)) {
      setInputValue(value);
    }
  };

  const handleFromUnitChange = (e) => setFromUnit(e.target.value);
  const handleToUnitChange = (e) => setToUnit(e.target.value);

  // Handlers para viewport (solo enteros positivos)
  const handleViewportWidthChange = (e) => {
    const value = e.target.value;
    if (value === "" || /^\d*$/.test(value)) {
      setViewportWidth(value);
    }
  };
  const handleViewportHeightChange = (e) => {
    const value = e.target.value;
    if (value === "" || /^\d*$/.test(value)) {
      setViewportHeight(value);
    }
  };

  return {
    inputValue,
    fromUnit,
    toUnit,
    baseFontSize,
    viewportWidth,
    viewportHeight,
    result,
    units: UNITS,
    needsViewportInput,
    handleInputChange,
    handleFromUnitChange,
    handleToUnitChange,
    handleViewportWidthChange,
    handleViewportHeightChange,
  };
};
