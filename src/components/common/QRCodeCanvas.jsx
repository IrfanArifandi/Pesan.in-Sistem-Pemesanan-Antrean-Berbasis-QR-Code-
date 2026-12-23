import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { Download } from 'lucide-react';

export default function QRCodeCanvas({
  value,
  size = 180,
  downloadFilename,
  caption,
  showDownload = false,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || !value) return;
    QRCode.toCanvas(
      canvasRef.current,
      value,
      {
        width: size,
        margin: 2,
        color: {
          dark: '#0A0A0A',
          light: '#FFFFFF',
        },
        errorCorrectionLevel: 'M',
      },
      () => {}
    );
  }, [value, size]);

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = downloadFilename || 'qr-pesan-in.png';
    a.click();
  };

  return (
    <div className="flex flex-col items-center">
      <div className="p-3 bg-white rounded-2xl border border-[#E4E4E7] shadow-xs inline-flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={size}
          height={size}
          aria-label={caption || 'Kode QR'}
          className="block rounded-lg"
        />
      </div>
      {caption && (
        <p className="mt-2 text-xs text-[#6B6B70] text-center max-w-[220px] break-all">
          {caption}
        </p>
      )}
      {showDownload && (
        <button
          type="button"
          onClick={handleDownload}
          className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-full bg-[#0A0A0A] text-white text-xs font-semibold hover:bg-black/85 active:scale-[0.98] transition cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Unduh PNG</span>
        </button>
      )}
    </div>
  );
}
