// src/features/typography-tool/UnitConverter.jsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useConverter } from '../../hooks/useConverter';
import CopyButton from '../../components/CopyButton';
import './UnitConverter.css';

const UnitConverter = () => {
  const { t } = useTranslation();
  const {
    inputValue,
    fromUnit,
    toUnit,
    viewportWidth,
    viewportHeight,
    result,
    units,
    handleInputChange,
    handleFromUnitChange,
    handleToUnitChange,
    handleViewportWidthChange,
    handleViewportHeightChange,
    needsViewportInput,
  } = useConverter();

  return (
    <div className="unit-converter">
      {/* Título - TRADUCIDO */}
      <h2 className="converter-title">{t('tool.unitConverter.title')}</h2>

      {/* Fila de entrada y unidades */}
      <div className="converter-row">
        <div className="input-group">
          {/* Label "Value" - TRADUCIDO */}
          <label htmlFor="inputValue" className="input-label">{t('tool.unitConverter.value')}</label>
          <input
            type="text"
            id="inputValue"
            value={inputValue}
            onChange={handleInputChange}
            className="input-field"
            inputMode="decimal"
            lang="en-US"
            placeholder="0"
          />
        </div>

        <div className="input-group">
          {/* Label "From" - TRADUCIDO */}
          <label htmlFor="fromUnit" className="input-label">{t('tool.unitConverter.from')}</label>
          <select
            id="fromUnit"
            value={fromUnit}
            onChange={handleFromUnitChange}
            className="select-field"
          >
            {units.map((unit) => (
              <option key={unit.value} value={unit.value}>
                {/* Las unidades (px, rem, em) NO se traducen */}
                {unit.label}
              </option>
            ))}
          </select>
        </div>

        {/* Arrow (símbolo visual, no necesita traducción) */}
        <div className="converter-arrow">→</div>

        <div className="input-group">
          {/* Label "To" - TRADUCIDO */}
          <label htmlFor="toUnit" className="input-label">{t('tool.unitConverter.to')}</label>
          <select
            id="toUnit"
            value={toUnit}
            onChange={handleToUnitChange}
            className="select-field"
          >
            {units.map((unit) => (
              <option key={unit.value} value={unit.value}>
                {unit.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Input condicional de Viewport */}
      {needsViewportInput && (
        <div className="converter-row">
          {fromUnit === "vw" || toUnit === "vw" ? (
            <div className="input-group full-width">
              <label htmlFor="viewportWidth" className="input-label">
                {t('tool.unitConverter.viewportWidth')}
                <span className="input-hint">{t('tool.unitConverter.viewportWidthHint')}</span>
              </label>
              <input
                type="text"
                id="viewportWidth"
                value={viewportWidth}
                onChange={handleViewportWidthChange}
                className="input-field"
                placeholder="1920"
                inputMode="numeric"
                lang="en-US"
              />
            </div>
          ) : null}
          {fromUnit === "vh" || toUnit === "vh" ? (
            <div className="input-group full-width">
              <label htmlFor="viewportHeight" className="input-label">
                {t('tool.unitConverter.viewportHeight')}
                <span className="input-hint">{t('tool.unitConverter.viewportHeightHint')}</span>
              </label>
              <input
                type="text"
                id="viewportHeight"
                value={viewportHeight}
                onChange={handleViewportHeightChange}
                className="input-field"
                placeholder="1080"
                inputMode="numeric"
                lang="en-US"
              />
            </div>
          ) : null}
        </div>
      )}

      {/* Base font size - Fixed default */}
      <div className="converter-row">
        <div className="input-group full-width">
          <div className="base-font-info">
            <span className="base-font-info-text">{t('tool.unitConverter.baseFontSizeDefault')}</span>
          </div>
        </div>
      </div>

      {/* Resultado con botón de copiar */}
      <div className="converter-result">
        <div className="result-header">
          {/* "Result:" - TRADUCIDO */}
          <span className="result-label">{t('tool.unitConverter.result')}:</span>
          {/* Botón Copy - TRADUCIDO con estado */}
          <CopyButton
            text={`${result} ${toUnit}`}
            copyLabel={t('tool.unitConverter.copy')}
            copiedLabel={t('tool.unitConverter.copied')}
          />
        </div>
        {/* El resultado numérico (1 rem) NO se traduce */}
        <span className="result-value">{result} {toUnit}</span>
        {/* Fórmula - TRADUCIDA con interpolación de variables */}
        <span className="result-formula">
          {t('tool.unitConverter.formula', {
            value: inputValue === '' ? '0' : inputValue,
            from: fromUnit,
            result: result,
            to: toUnit
          })}
        </span>
      </div>
    </div>
  );
};

export default UnitConverter;