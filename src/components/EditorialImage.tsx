import { useState } from 'react';
import { Newspaper } from 'lucide-react';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export function EditorialImage({
  src,
  alt,
  className = 'h-full w-full object-cover',
  loading = 'lazy',
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0A174E] via-[#16286E] to-[#070F35] p-6 text-center text-white/80 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Newspaper className="mb-2 h-8 w-8 text-[#F5D042]/80" aria-hidden="true" />
        <span className="max-w-[20ch] text-xs font-medium leading-snug text-white/75 line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
