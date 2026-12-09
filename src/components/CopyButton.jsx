import React from 'react';
import { Check, Copy } from 'lucide-react';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import './CopyButton.css';

const CopyButton = ({ text, copyLabel, copiedLabel }) => {
  const { isCopied, copy } = useCopyToClipboard();

  return (
    <button
      type="button"
      onClick={() => copy(text)}
      className={`copy-btn ${isCopied ? 'copied' : ''}`}
      aria-label={copyLabel}
      title={copyLabel}
    >
      {isCopied ? (
        <>
          <Check className="icon" size={14} aria-hidden="true" />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <Copy className="icon" size={14} aria-hidden="true" />
          <span>{copyLabel}</span>
        </>
      )}
    </button>
  );
};

export default CopyButton;
