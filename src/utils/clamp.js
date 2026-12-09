export const FONT_UNITS = [
  { value: "px", label: "px" },
  { value: "rem", label: "rem" },
];

export const computeFontSizeAtViewport = (
  viewportWidth,
  viewportMin,
  viewportMax,
  fontSizeMin,
  fontSizeMax,
) => {
  if (viewportMin >= viewportMax || fontSizeMin >= fontSizeMax) return fontSizeMin;
  if (viewportWidth <= viewportMin) return fontSizeMin;
  if (viewportWidth >= viewportMax) return fontSizeMax;

  const slope = (fontSizeMax - fontSizeMin) / (viewportMax - viewportMin);
  const intercept = fontSizeMin - slope * viewportMin;

  return parseFloat((intercept + slope * viewportWidth).toFixed(2));
};

export const calculateClamp = (
  viewportMin,
  viewportMax,
  fontSizeMin,
  fontSizeMax,
  fontUnit,
  baseFontSize = 16,
) => {
  // Validaciones básicas
  if (viewportMin >= viewportMax) {
    return { error: "Viewport min must be less than viewport max" };
  }

  if (fontSizeMin >= fontSizeMax) {
    return { error: "Font size min must be less than font size max" };
  }

  // Convertir a px cuando fontUnit es rem para calcular pendiente e intercepto correctamente
  const unitFactor = fontUnit === "rem" ? baseFontSize : 1;
  const minPx = fontSizeMin * unitFactor;
  const maxPx = fontSizeMax * unitFactor;

  const slopePx = (maxPx - minPx) / (viewportMax - viewportMin);
  const interceptPx = minPx - slopePx * viewportMin;
  const interceptOut = interceptPx / unitFactor;
  const vwValue = slopePx * 100;

  // Formatear valores
  const format = (num) => parseFloat(num.toFixed(4));
  const formattedIntercept = format(interceptOut);
  const formattedVw = format(vwValue);

  const ideal =
    formattedIntercept < 0
      ? `${formattedVw}vw - ${format(Math.abs(interceptOut))}${fontUnit}`
      : `${formattedIntercept}${fontUnit} + ${formattedVw}vw`;

  return {
    min: `${format(fontSizeMin)}${fontUnit}`,
    max: `${format(fontSizeMax)}${fontUnit}`,
    ideal,
    full: `clamp(${format(fontSizeMin)}${fontUnit}, ${ideal}, ${format(fontSizeMax)}${fontUnit})`,
  };
};
