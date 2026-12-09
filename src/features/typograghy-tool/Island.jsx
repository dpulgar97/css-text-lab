// src/features/typography-tool/Island.jsx
import React, { useMemo } from 'react';
import UnitConverter from './UnitConverter';
import ClampGenerator from './ClampGenerator';
import ViewportPreview from './ViewportPreview';
import { useTranslation } from 'react-i18next';
import { useClamp } from '../../hooks/useClamp';

import './Island.css';

const Island = () => {
  const { t } = useTranslation();
  const clamp = useClamp();

  const clampData = useMemo(
    () => ({
      clampValue: clamp.clampResult?.full || '',
      fontUnit: clamp.fontUnit,
      viewportMin: parseFloat(clamp.viewportMin) || 600,
      viewportMax: parseFloat(clamp.viewportMax) || 1400,
      fontSizeMin: parseFloat(clamp.fontSizeMin) || 16,
      fontSizeMax: parseFloat(clamp.fontSizeMax) || 24,
    }),
    [
      clamp.clampResult,
      clamp.fontUnit,
      clamp.viewportMin,
      clamp.viewportMax,
      clamp.fontSizeMin,
      clamp.fontSizeMax,
    ],
  );

  return (
    <div className="island-container">
       <header className="island-header">
        <h2 className="island-title">{t('tool.island.title')}</h2>
        <p className="island-subtitle">
          {t('tool.island.subtitle')}
        </p>
      </header>

      <div className="island-body">

        <section className="island-controls">
          <div className="control-section">
            <UnitConverter />
          </div>

          <div className="control-section">
            <ClampGenerator {...clamp} />
          </div>
        </section>

        <section className="island-preview">
          <ViewportPreview clampData={clampData} />
        </section>

      </div>
    </div>
  );
};

export default Island;