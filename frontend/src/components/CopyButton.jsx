import { useEffect, useRef, useState } from 'react';

async function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  // Fallback for non-secure local contexts or older browsers
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();

  const succeeded = document.execCommand('copy');
  document.body.removeChild(textarea);

  if (!succeeded) {
    throw new Error('Clipboard copy was rejected by the browser.');
  }
}

export default function CopyButton({ text, label = 'Copy', disabled = false }) {
  const [status, setStatus] = useState('idle'); // idle | copied | error
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    if (!text || disabled) return;

    if (timerRef.current) clearTimeout(timerRef.current);

    try {
      await copyTextToClipboard(text);
      setStatus('copied');
    } catch {
      setStatus('error');
    }

    timerRef.current = setTimeout(() => {
      setStatus('idle');
    }, 2400);
  }

  const buttonClass = [
    'btn',
    'btn--secondary',
    'btn--sm',
    status === 'copied' ? 'btn--copy-success' : '',
    status === 'error' ? 'btn--copy-error' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const displayLabel =
    status === 'copied' ? 'Copied' : status === 'error' ? 'Copy failed' : label;

  return (
    <button
      type="button"
      className={buttonClass}
      onClick={handleCopy}
      disabled={disabled || !text}
      aria-live="polite"
    >
      {status === 'copied' ? (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : status === 'error' ? (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      )}
      <span>{displayLabel}</span>
    </button>
  );
}
