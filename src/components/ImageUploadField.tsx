import { useRef, useState } from 'react';
import { ImagePlus, Trash2, Upload } from 'lucide-react';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (dataUrl: string) => void;
  required?: boolean;
  helperText?: string;
}

const MAX_DATA_URL_LENGTH = 700000;
const RECOMPRESS_THRESHOLD = 500000;

function drawScaled(img: HTMLImageElement, maxWidth: number, quality: number): string {
  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas unavailable');
  }
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', quality);
}

function readAndCompressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Empty image data'));
        return;
      }

      const img = new Image();
      img.onerror = () => {
        if (result.length > MAX_DATA_URL_LENGTH) {
          reject(new Error('IMAGE_TOO_LARGE'));
          return;
        }
        resolve(result);
      };
      img.onload = () => {
        try {
          let compressed = drawScaled(img, 960, 0.72);
          if (compressed.length > RECOMPRESS_THRESHOLD) {
            compressed = drawScaled(img, 720, 0.55);
          }
          if (compressed.length > MAX_DATA_URL_LENGTH) {
            compressed = drawScaled(img, 560, 0.48);
          }
          if (compressed.length > MAX_DATA_URL_LENGTH) {
            reject(new Error('IMAGE_TOO_LARGE'));
            return;
          }
          resolve(compressed);
        } catch {
          if (result.length > MAX_DATA_URL_LENGTH) {
            reject(new Error('IMAGE_TOO_LARGE'));
            return;
          }
          resolve(result);
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function ImageUploadField({
  label,
  value,
  onChange,
  required = false,
  helperText = 'PNG, JPG, or WebP from your device (auto-optimized)',
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      event.target.value = '';
      return;
    }
    setError('');
    setBusy(true);
    try {
      const dataUrl = await readAndCompressImage(file);
      setFileName(file.name);
      onChange(dataUrl);
    } catch (err) {
      if (err instanceof Error && err.message === 'IMAGE_TOO_LARGE') {
        setError('Image is too large even after compression. Please pick a smaller image.');
      } else {
        setError('Failed to process image file.');
      }
    } finally {
      setBusy(false);
      event.target.value = '';
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-navy">
          {label}
          {required && <span className="ml-0.5 text-red-600">*</span>}
        </span>
        {value && (
          <button
            type="button"
            onClick={() => {
              setFileName('');
              onChange('');
            }}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-ink/55 transition-colors hover:text-red-700"
          >
            <Trash2 className="h-3 w-3" aria-hidden="true" />
            Remove
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="sr-only"
      />

      {value ? (
        <div className="flex items-center gap-3 rounded-sm border border-navy/15 bg-paper/60 p-2.5">
          <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xs bg-white">
            <img
              src={value}
              alt={label}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-navy">
              {fileName || 'Uploaded image'}
            </p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-navy/75 underline underline-offset-2 transition-colors hover:text-navy"
            >
              <Upload className="h-3 w-3" aria-hidden="true" />
              {busy ? 'Processing...' : 'Replace image'}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="flex w-full items-center justify-center gap-2.5 rounded-sm border border-dashed border-navy/25 bg-paper/50 px-4 py-4 text-xs font-semibold text-navy transition-colors hover:border-navy hover:bg-paper"
        >
          <ImagePlus className="h-4 w-4 text-navy/70" aria-hidden="true" />
          <span>{busy ? 'Processing...' : 'Choose image file'}</span>
        </button>
      )}

      {error ? (
        <p className="text-[11px] text-red-700">{error}</p>
      ) : (
        helperText && <p className="text-[11px] text-ink/45">{helperText}</p>
      )}
    </div>
  );
}
