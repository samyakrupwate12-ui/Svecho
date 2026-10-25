'use client';

import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Eye, ExternalLink, Info, Check, Copy } from 'lucide-react';
import Link from 'next/link';

interface QrCodeCardProps {
  slug: string;
  businessName: string;
}

export function QrCodeCard({ slug, businessName }: QrCodeCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [targetUrl, setTargetUrl] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    // Generate full URL
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const fullUrl = `${origin}/r/${slug}`;
    setTargetUrl(fullUrl);

    if (canvasRef.current && fullUrl) {
      QRCode.toCanvas(
        canvasRef.current,
        fullUrl,
        {
          width: 220,
          margin: 1.5,
          color: {
            dark: '#1e293b',
            light: '#ffffff'
          }
        },
        (error) => {
          if (error) console.error('QR generation error:', error);
          else if (canvasRef.current) {
            setQrDataUrl(canvasRef.current.toDataURL('image/png'));
          }
        }
      );
    }
  }, [slug]);

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `${slug}-svecho-qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.warn('Clipboard failed:', err);
    }
  };

  const isLocalhost = typeof window !== 'undefined' && (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  );

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-neutral-200/90 shadow-xs relative overflow-hidden">
      <div className="flex flex-col md:flex-row items-center gap-6">
        {/* Left column / text & action buttons */}
        <div className="flex-1 space-y-3">
          <div className="space-y-1">
            <h3 className="text-xl sm:text-2xl font-black text-neutral-900 tracking-tight">
              Turn visits into voices
            </h3>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Share a simple QR code at your checkout counter, tables, or storefront and let your customers easily share their experience.
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              onClick={handleDownload}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-neutral-900 hover:bg-neutral-800 active:scale-98 text-white text-sm font-semibold rounded-xl shadow-xs transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download QR
            </button>

            <Link
              href={`/r/${slug}`}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-neutral-100 hover:bg-neutral-200/80 active:scale-98 text-neutral-800 text-sm font-semibold rounded-xl border border-neutral-200/80 transition-all"
            >
              <Eye className="w-4 h-4 text-neutral-500" />
              Preview review page
            </Link>

            <button
              onClick={handleCopyLink}
              title="Copy customer review link"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-neutral-600 hover:text-neutral-900 bg-neutral-50 hover:bg-neutral-100 rounded-xl border border-neutral-200/60 transition-all cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-lime-600" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right column / QR code display with lime spark accents */}
        <div className="relative shrink-0 flex flex-col items-center">
          {/* Lime spark accent over QR code matching mockup */}
          <svg
            className="absolute -top-3.5 -right-3.5 w-7 h-7 text-lime-500 stroke-current fill-none stroke-[2.5] stroke-linecap-round pointer-events-none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
          </svg>

          {/* QR Container */}
          <div className="p-3 bg-lime-50/70 border border-lime-200/70 rounded-2xl shadow-xs flex flex-col items-center">
            <canvas
              ref={canvasRef}
              className="w-28 h-28 sm:w-32 sm:h-32 rounded-lg bg-white p-1"
            />
            <span className="text-[10px] font-mono font-medium text-neutral-500 mt-1 max-w-[130px] truncate text-center">
              /r/{slug}
            </span>
          </div>
        </div>
      </div>

      {/* Localhost notice requirement */}
      {isLocalhost && (
        <div className="mt-4 pt-3 border-t border-neutral-100 flex items-start gap-2 text-xs text-neutral-500">
          <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <p>
            <strong className="text-neutral-700">Prototype Note:</strong> Because you are running on <code className="bg-neutral-100 px-1 py-0.5 rounded text-neutral-700 font-mono text-[11px]">localhost</code>, scanning this QR code with a physical phone will only connect if both devices are on the same local Wi-Fi network (or using a tunnel). For instant testing, click &quot;Preview review page&quot; directly.
          </p>
        </div>
      )}
    </div>
  );
}
