import { ImageOff } from 'lucide-react';
import { useState } from 'react';

export function ProductImage({ src, alt, className = '' }: { src?: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState<string>();
  if (!src || failed === src) {
    return (
      <div role="img" aria-label={`${alt} (no image)`} className={`grid place-items-center bg-line/40 text-muted ${className}`}>
        <ImageOff className="size-6" aria-hidden />
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(src)} className={`object-cover ${className}`} />;
}
