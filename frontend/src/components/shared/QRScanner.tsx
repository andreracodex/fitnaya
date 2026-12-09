import { useEffect, useId } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

export function QRScanner({ onScan }: { onScan: (decodedText: string) => void }) {
  const elementId = useId().replace(/:/g, '');

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      elementId,
      { fps: 10, qrbox: { width: 240, height: 240 } },
      false,
    );

    scanner.render(
      (text) => onScan(text),
      () => {
        // ignore per-frame scan misses
      },
    );

    return () => {
      scanner.clear().catch(() => null);
    };
  }, [elementId, onScan]);

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-panel p-3">
      <div id={elementId} className="w-full" />
    </div>
  );
}
