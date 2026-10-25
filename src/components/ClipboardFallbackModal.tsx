'use client';

import React, { useRef } from 'react';
import { Copy, X, Check, AlertCircle } from 'lucide-react';

interface ClipboardFallbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  textToCopy: string;
  title?: string;
  description?: string;
}

export function ClipboardFallbackModal({
  isOpen,
  onClose,
  textToCopy,
  title = 'Copy Your Review Draft',
  description = 'Your browser blocked automatic clipboard access. Please tap below to copy manually.'
}: ClipboardFallbackModalProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [manualCopied, setManualCopied] = React.useState(false);

  if (!isOpen) return null;

  const handleManualCopy = () => {
    if (textareaRef.current) {
      textareaRef.current.select();
      textareaRef.current.setSelectionRange(0, 99999);
      try {
        document.execCommand('copy');
        setManualCopied(true);
        setTimeout(() => setManualCopied(false), 2000);
      } catch (err) {
        console.warn('execCommand failed', err);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-neutral-200 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-neutral-900 font-bold text-lg">
            <AlertCircle className="w-5 h-5 text-amber-500" />
            <h3>{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-neutral-600 leading-relaxed">
          {description}
        </p>

        <div className="relative">
          <textarea
            ref={textareaRef}
            readOnly
            value={textToCopy}
            onClick={(e) => (e.target as HTMLTextAreaElement).select()}
            className="w-full h-32 p-3 text-sm bg-neutral-50 rounded-xl border border-neutral-300 font-sans text-neutral-800 focus:outline-none focus:ring-2 focus:ring-lime-500 resize-none select-all"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-100 rounded-xl transition-colors"
          >
            Close
          </button>
          <button
            onClick={handleManualCopy}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-lime-500 hover:bg-lime-600 text-neutral-900 font-bold text-sm rounded-xl transition-all shadow-sm active:scale-98"
          >
            {manualCopied ? (
              <>
                <Check className="w-4 h-4" />
                Copied to clipboard!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Select & Copy All
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
