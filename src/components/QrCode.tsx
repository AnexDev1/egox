import { useEffect, useState } from 'react';
import { qrSvg } from '../lib/qr';

/** Renders a QR code as inline SVG (generated locally, no network). */
export default function QrCode({ text, label, size = 180 }: { text: string; label: string; size?: number }) {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    let alive = true;
    qrSvg(text).then((s) => alive && setSvg(s));
    return () => { alive = false; };
  }, [text]);
  return (
    <div className="qr" style={{ width: size, height: size }} role="img" aria-label={label}
      // The SVG string comes from the qrcode library, not from user input.
      dangerouslySetInnerHTML={{ __html: svg }} />
  );
}
