import { useState } from 'react';
import { Check, Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  className?: string;
}

export function PWAInstallButton({ compact = false, className = '' }: PWAInstallButtonProps) {
  const { canInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border ${className}`}
        style={{
          backgroundColor: 'var(--accent-soft)',
          borderColor: 'var(--border-color)',
          color: 'var(--accent-primary)',
        }}
      >
        <Check className="w-3.5 h-3.5" />
        Installed Offline
      </span>
    );
  }

  const handleClick = async () => {
    if (canInstall) {
      await promptInstall();
    } else {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`${compact ? 'btn-secondary py-1.5 px-3 text-xs' : 'btn-primary text-sm'} inline-flex items-center gap-2 ${className}`}
      >
        {canInstall ? <Download className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
        <span>{compact ? 'Install App' : 'Install on Android / Offline'}</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(10, 12, 16, 0.65)' }}
          role="dialog"
          aria-modal="true"
          aria-label="Install Nkore-Kiga Studio offline"
        >
          <div className="surface-card w-full max-w-md p-6 rounded-2xl relative">
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:opacity-80"
              style={{ color: 'var(--ink-secondary)' }}
              aria-label="Close install instructions"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-display text-xl font-bold mb-2">Install Nkore-Kiga Studio</h3>
            <p className="text-sm mb-4" style={{ color: 'var(--ink-secondary)' }}>
              {isIOS
                ? 'Save this offline studio directly to your iPhone or iPad home screen:'
                : 'Install this 100% offline app onto your Android phone or desktop browser:'}
            </p>
            <ol className="space-y-3 text-sm" style={{ color: 'var(--ink-primary)' }}>
              {isIOS ? (
                <>
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono-code font-bold" style={{ color: 'var(--accent-primary)' }}>1.</span>
                    <span>Tap the <Share className="w-3.5 h-3.5 inline mx-0.5" /> Share button in Safari.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono-code font-bold" style={{ color: 'var(--accent-primary)' }}>2.</span>
                    <span>Select <strong>Add to Home Screen</strong>.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono-code font-bold" style={{ color: 'var(--accent-primary)' }}>3.</span>
                    <span>Launch from your home screen with zero internet needed.</span>
                  </li>
                </>
              ) : (
                <>
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono-code font-bold" style={{ color: 'var(--accent-primary)' }}>1.</span>
                    <span>Open this app in Chrome, Edge, or Brave on Android or desktop.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono-code font-bold" style={{ color: 'var(--accent-primary)' }}>2.</span>
                    <span>Open the browser menu (⋮) and tap <strong>Add to Home screen</strong> or <strong>Install app</strong>.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono-code font-bold" style={{ color: 'var(--accent-primary)' }}>3.</span>
                    <span>All SQLite dictionary data, Web Audio TTS, G2P rules, cultural texts, and 3D heritage scenes work completely offline.</span>
                  </li>
                </>
              )}
            </ol>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="btn-primary text-sm"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
