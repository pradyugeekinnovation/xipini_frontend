import React from 'react';
import { UploadCloud, X, ArrowUp } from 'lucide-react';

const SAMPLE_PRESET_IMAGES = [
  '/images/muga-gold-sador.jpg',
  '/images/pat-ivory-crimson.jpg',
  '/images/bridal-mekhela.jpg',
  '/images/bihu-festive-sador.jpg',
  '/images/eri-contemporary.jpg',
  '/images/lounge-emerald-muga.jpg',
];

export function ImageUploader({ images = [], onChange, max = 5, label = 'Upload Images' }) {
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    const urls = files.map((file) => URL.createObjectURL(file));
    onChange([...images, ...urls].slice(0, max));
  };

  const addSampleImage = (url) => {
    if (images.includes(url) || images.length >= max) return;
    onChange([...images, url]);
  };

  const removeAt = (idx) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  const movePrimary = (idx) => {
    if (idx === 0) return;
    const copy = [...images];
    const [picked] = copy.splice(idx, 1);
    onChange([picked, ...copy]);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-charcoal">
          {label} ({images.length}/{max})
        </span>
      </div>

      <label className="flex flex-col items-center justify-center border border-dashed border-gold/70 bg-ivory/60 p-5 cursor-pointer hover:bg-beige/40 transition-colors">
        <UploadCloud className="w-6 h-6 text-burgundy mb-1.5" />
        <span className="text-xs font-medium text-burgundy">
          Click to upload handloom photographs
        </span>
        <span className="text-[11px] text-muted mt-0.5">
          JPG, PNG or WebP — First image is primary cover
        </span>
        <input type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={handleFileChange} className="hidden" />
      </label>

      {/* Quick sample swatches for effortless demo testing */}
      <div className="space-y-1">
        <p className="text-[11px] text-muted">Or pick from studio lookbook samples:</p>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_PRESET_IMAGES.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => addSampleImage(src)}
              className="w-11 h-12 border border-champagne overflow-hidden hover:border-burgundy transition-colors relative group"
              title="Use sample photo"
            >
              <img src={src} alt={`Sample ${i + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 pt-1">
          {images.map((src, idx) => (
            <div key={`${src}-${idx}`} className="relative aspect-[3/4] border border-champagne bg-white group">
              <img src={src} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
              {idx === 0 && (
                <span className="absolute bottom-1 left-1 bg-burgundy text-ivory text-[9px] px-1.5 py-0.5 uppercase tracking-wider">
                  Cover
                </span>
              )}
              <div className="absolute top-1 right-1 flex gap-1">
                {idx > 0 && (
                  <button
                    type="button"
                    onClick={() => movePrimary(idx)}
                    title="Set as cover"
                    className="w-5 h-5 bg-ivory/90 text-burgundy flex items-center justify-center shadow"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeAt(idx)}
                  title="Remove"
                  className="w-5 h-5 bg-burgundy text-ivory flex items-center justify-center shadow"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
