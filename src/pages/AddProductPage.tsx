import React, { useState } from 'react';
import { ImagePlus, Star, Upload, X } from 'lucide-react';
import { CATEGORIES, CONDITIONS, GENDERS, GHANA_LOCATIONS, SIZES } from '../data/mockData';
import { useMarketplace } from '../context/MarketplaceContext';
import { Link, useRouter } from '../lib/router';
import { Category, Condition, DeliveryOption, GarmentSilhouette, Gender, GhanaLocation } from '../types/marketplace';
import { GarmentStudioSvg } from '../components/ProductMedia';

const MAX_PHOTOS = 5;
const MAX_DIMENSION = 1080;

const SILHOUETTE_OPTIONS: { value: GarmentSilhouette; label: string }[] = [
  { value: 'shirt', label: 'Shirt / Top' },
  { value: 'tshirt', label: 'T-Shirt' },
  { value: 'jacket', label: 'Jacket / Outerwear' },
  { value: 'dress', label: 'Dress' },
  { value: 'skirt', label: 'Skirt' },
  { value: 'trousers', label: 'Trousers / Jeans' },
  { value: 'shorts', label: 'Shorts' },
  { value: 'sneakers', label: 'Sneakers' },
  { value: 'loafers', label: 'Loafers / Flats' },
  { value: 'bag', label: 'Handbag / Satchel' },
  { value: 'tote', label: 'Tote Bag' },
  { value: 'cap', label: 'Cap / Hat' },
];

const SWATCH_COLORS = [
  { name: 'Electric Violet', hex: '#6D28D9' },
  { name: 'Deep Aubergine', hex: '#2E1065' },
  { name: 'Coral Rose', hex: '#E11D48' },
  { name: 'Sunburst Gold', hex: '#EAB308' },
  { name: 'Indigo Denim', hex: '#3B5C82' },
  { name: 'Washed Black', hex: '#2C2E2B' },
  { name: 'Cream / Stone', hex: '#E4DEC9' },
];

async function compressImageFile(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = objectUrl;
    });

    const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    ctx.drawImage(img, 0, 0, width, height);
    const webp = canvas.toDataURL('image/webp', 0.82);
    if (webp.startsWith('data:image/webp')) return webp;
    return canvas.toDataURL('image/jpeg', 0.84);
  } catch {
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') resolve(reader.result);
        else reject(new Error('Failed to read image'));
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function AddProductPage() {
  const { addSellerProduct, user } = useMarketplace();
  const { navigate } = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>("Women's Clothing");
  const [gender, setGender] = useState<Gender>('Women');
  const [brand, setBrand] = useState('');
  const [price, setPrice] = useState('');
  const [previousPrice, setPreviousPrice] = useState('');
  const [condition, setCondition] = useState<Condition>('SLIGHTLY USED');
  const [size, setSize] = useState('M');
  const [location, setLocation] = useState<GhanaLocation>(user?.location || 'Accra');
  const [stock, setStock] = useState('1');
  const [negotiable, setNegotiable] = useState(true);
  const [deliveryOption, setDeliveryOption] = useState<DeliveryOption>('Pickup & Rider Delivery');
  const [photos, setPhotos] = useState<string[]>([]);
  const [activePreviewIndex, setActivePreviewIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessingPhotos, setIsProcessingPhotos] = useState(false);
  const [silhouette, setSilhouette] = useState<GarmentSilhouette>('shirt');
  const [colorHex, setColorHex] = useState('#6D28D9');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const processFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const validImages = files.filter((f) => f.type.startsWith('image/'));

    if (validImages.length === 0) {
      setErrors((prev) => ({
        ...prev,
        image: 'Please select valid image files (JPG, PNG, WebP).',
      }));
      return;
    }

    const availableSlots = MAX_PHOTOS - photos.length;
    if (availableSlots <= 0) {
      setErrors((prev) => ({
        ...prev,
        image: `Maximum of ${MAX_PHOTOS} photos reached. Remove one to add another.`,
      }));
      return;
    }

    const batch = validImages.slice(0, availableSlots);
    setIsProcessingPhotos(true);
    try {
      const encoded = await Promise.all(batch.map((file) => compressImageFile(file)));
      setPhotos((prev) => {
        const next = [...prev, ...encoded].slice(0, MAX_PHOTOS);
        return next;
      });
      setErrors((prev) => {
        const copy = { ...prev };
        if (validImages.length > availableSlots) {
          copy.image = `Added ${batch.length} photos (limit is ${MAX_PHOTOS} per listing).`;
        } else {
          delete copy.image;
        }
        return copy;
      });
    } catch {
      setErrors((prev) => ({
        ...prev,
        image: 'Could not process one of the selected photos. Try another image.',
      }));
    } finally {
      setIsProcessingPhotos(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    void processFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void processFiles(e.dataTransfer.files);
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => {
      const next = prev.filter((_, i) => i !== index);
      setActivePreviewIndex((cur) => Math.min(cur, Math.max(0, next.length - 1)));
      return next;
    });
  };

  const setAsCoverPhoto = (index: number) => {
    if (index === 0) return;
    setPhotos((prev) => {
      const target = prev[index];
      if (!target) return prev;
      return [target, ...prev.filter((_, i) => i !== index)];
    });
    setActivePreviewIndex(0);
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (title.trim().length < 4) next.title = 'Enter a descriptive title (at least 4 characters).';
    if (description.trim().length < 15) {
      next.description = 'Describe condition, fit, or flaws (at least 15 characters).';
    }
    const numPrice = Number(price);
    if (!price || Number.isNaN(numPrice) || numPrice <= 0) {
      next.price = 'Enter a valid selling price in GH₵.';
    }
    if (previousPrice) {
      const numPrev = Number(previousPrice);
      if (Number.isNaN(numPrev) || numPrev <= numPrice) {
        next.previousPrice = 'Previous price must be higher than the current selling price.';
      }
    }
    const numStock = Number(stock);
    if (Number.isNaN(numStock) || numStock < 1 || numStock > 20) {
      next.stock = 'Quantity must be between 1 and 20.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    addSellerProduct({
      title,
      description,
      category,
      gender,
      brand: brand.trim() || 'Local / Unbranded',
      price: Number(price),
      previousPrice: previousPrice ? Number(previousPrice) : undefined,
      condition,
      size,
      location,
      stock: Number(stock),
      negotiable,
      deliveryOption,
      imageUrl: photos[0] || undefined,
      images: photos.length > 0 ? photos : undefined,
      garmentArt: {
        silhouette,
        primaryColor: colorHex,
        secondaryColor: '#2E1065',
        accentColor: '#FACC15',
      },
    });

    navigate('/seller/dashboard');
  };

  const previewPhoto = photos[activePreviewIndex] || photos[0];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <Link to="/seller/dashboard" className="text-xs font-semibold text-brand-green hover:underline">
          ← Back to seller dashboard
        </Link>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-brand-ink mt-1">
          List an item for sale
        </h1>
        <p className="text-sm text-brand-muted mt-1">
          New listings appear immediately on the THRIFTED homepage and your Seller Dashboard.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-brand-surface border border-brand-border rounded-xl p-5 sm:p-6 space-y-4">
          <div>
            <label htmlFor="prod-title" className="block text-xs font-semibold text-brand-ink mb-1">
              Product title *
            </label>
            <input
              id="prod-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Vintage Forest Green Corduroy Overshirt"
              className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2.5 text-sm text-brand-ink"
            />
            {errors.title && <p className="text-xs text-[#C63D2F] mt-1">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="prod-desc" className="block text-xs font-semibold text-brand-ink mb-1">
              Description *
            </label>
            <textarea
              id="prod-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Include fit notes, fabric, measurements, and any minor signs of wear..."
              className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2.5 text-sm text-brand-ink"
            />
            {errors.description && <p className="text-xs text-[#C63D2F] mt-1">{errors.description}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="prod-cat" className="block text-xs font-semibold text-brand-ink mb-1">
                Category *
              </label>
              <select
                id="prod-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2.5 text-sm text-brand-ink"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prod-gender" className="block text-xs font-semibold text-brand-ink mb-1">
                Gender *
              </label>
              <select
                id="prod-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2.5 text-sm text-brand-ink"
              >
                {GENDERS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prod-brand" className="block text-xs font-semibold text-brand-ink mb-1">
                Brand (optional)
              </label>
              <input
                id="prod-brand"
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Zara, Nike"
                className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2.5 text-sm text-brand-ink"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label htmlFor="prod-cond" className="block text-xs font-semibold text-brand-ink mb-1">
                Condition *
              </label>
              <select
                id="prod-cond"
                value={condition}
                onChange={(e) => setCondition(e.target.value as Condition)}
                className="w-full rounded-lg border border-brand-border bg-brand-cream px-2.5 py-2.5 text-sm text-brand-ink"
              >
                {CONDITIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prod-price" className="block text-xs font-semibold text-brand-ink mb-1">
                Price (GH₵) *
              </label>
              <input
                id="prod-price"
                type="number"
                min="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="120"
                className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2.5 text-sm text-brand-ink tabular-nums"
              />
              {errors.price && <p className="text-xs text-[#C63D2F] mt-1">{errors.price}</p>}
            </div>

            <div>
              <label htmlFor="prod-prev-price" className="block text-xs font-semibold text-brand-ink mb-1">
                Old price
              </label>
              <input
                id="prod-prev-price"
                type="number"
                min="1"
                value={previousPrice}
                onChange={(e) => setPreviousPrice(e.target.value)}
                placeholder="160"
                className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2.5 text-sm text-brand-ink tabular-nums"
              />
              {errors.previousPrice && <p className="text-xs text-[#C63D2F] mt-1">{errors.previousPrice}</p>}
            </div>

            <div>
              <label htmlFor="prod-size" className="block text-xs font-semibold text-brand-ink mb-1">
                Size *
              </label>
              <select
                id="prod-size"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                className="w-full rounded-lg border border-brand-border bg-brand-cream px-2.5 py-2.5 text-sm text-brand-ink"
              >
                {SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="prod-loc" className="block text-xs font-semibold text-brand-ink mb-1">
                Location *
              </label>
              <select
                id="prod-loc"
                value={location}
                onChange={(e) => setLocation(e.target.value as GhanaLocation)}
                className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2.5 text-sm text-brand-ink"
              >
                {GHANA_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prod-stock" className="block text-xs font-semibold text-brand-ink mb-1">
                Quantity *
              </label>
              <input
                id="prod-stock"
                type="number"
                min="1"
                max="20"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2.5 text-sm text-brand-ink tabular-nums"
              />
              {errors.stock && <p className="text-xs text-[#C63D2F] mt-1">{errors.stock}</p>}
            </div>

            <div>
              <label htmlFor="prod-delivery" className="block text-xs font-semibold text-brand-ink mb-1">
                Fulfillment
              </label>
              <select
                id="prod-delivery"
                value={deliveryOption}
                onChange={(e) => setDeliveryOption(e.target.value as DeliveryOption)}
                className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2.5 text-sm text-brand-ink"
              >
                <option value="Pickup & Rider Delivery">Pickup &amp; Rider Delivery</option>
                <option value="Pickup only">Pickup only</option>
                <option value="Rider Delivery">Rider Delivery</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2.5 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={negotiable}
              onChange={(e) => setNegotiable(e.target.checked)}
              className="accent-brand-green w-4 h-4"
            />
            <span className="text-xs font-semibold text-brand-ink">
              Allow buyers to negotiate price (enable Make an Offer button)
            </span>
          </label>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-brand-green hover:bg-brand-green-dark text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Publish listing to marketplace
            </button>
          </div>
        </div>

        {/* Right: Multi-Photo Upload & Preview */}
        <div className="lg:col-span-5 bg-brand-surface border border-brand-border rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-bold text-base text-brand-ink">Item photos</h2>
            <span className="text-xs font-semibold text-brand-muted tabular-nums">
              {photos.length} / {MAX_PHOTOS}
            </span>
          </div>

          <div className="relative aspect-[4/3] rounded-lg overflow-hidden border border-brand-border bg-brand-stone">
            {previewPhoto ? (
              <>
                <img
                  src={previewPhoto}
                  alt={`Listing preview ${activePreviewIndex + 1}`}
                  className="w-full h-full object-cover"
                />
                {activePreviewIndex === 0 ? (
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-brand-green text-white text-[10px] font-bold">
                    Cover photo
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAsCoverPhoto(activePreviewIndex)}
                    className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-1 rounded bg-brand-surface/95 border border-brand-border text-[11px] font-semibold text-brand-ink hover:border-brand-green cursor-pointer"
                  >
                    <Star className="w-3 h-3 text-brand-green" />
                    Set as cover
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removePhoto(activePreviewIndex)}
                  aria-label="Remove selected photo"
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-brand-surface/95 border border-brand-border text-brand-ink hover:text-brand-orange cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </>
            ) : (
              <GarmentStudioSvg
                garmentArt={{
                  silhouette,
                  primaryColor: colorHex,
                  secondaryColor: '#2E1065',
                  accentColor: '#FACC15',
                }}
              />
            )}
          </div>

          {/* Multi-photo thumbnail strip */}
          {photos.length > 0 && (
            <div className="grid grid-cols-5 gap-2">
              {photos.map((src, idx) => (
                <div key={`${src.slice(0, 32)}-${idx}`} className="relative group">
                  <button
                    type="button"
                    onClick={() => setActivePreviewIndex(idx)}
                    aria-label={`Preview photo ${idx + 1}`}
                    className={`w-full aspect-square rounded-lg overflow-hidden border block cursor-pointer ${
                      activePreviewIndex === idx
                        ? 'border-brand-green ring-2 ring-brand-green/40'
                        : 'border-brand-border hover:border-brand-ink/40'
                    }`}
                  >
                    <img
                      src={src}
                      alt={`Uploaded thumbnail ${idx + 1}`}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </button>
                  {idx === 0 && (
                    <span className="pointer-events-none absolute bottom-1 left-1 px-1 rounded bg-brand-green text-white text-[9px] font-bold leading-tight">
                      Cover
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removePhoto(idx)}
                    aria-label={`Remove photo ${idx + 1}`}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-brand-ink text-white flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}

              {photos.length < MAX_PHOTOS && (
                <label
                  title="Add another photo"
                  className="aspect-square rounded-lg border border-dashed border-brand-border hover:border-brand-green bg-brand-cream flex flex-col items-center justify-center text-brand-muted hover:text-brand-green cursor-pointer transition-colors"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span className="text-[10px] font-semibold mt-0.5">Add</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              )}
            </div>
          )}

          {/* Drag & Drop / Multi-file Upload Trigger */}
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center gap-1 w-full py-3.5 px-4 rounded-lg border border-dashed text-xs font-semibold cursor-pointer transition-colors text-center ${
              isDragging
                ? 'border-brand-green bg-brand-green-soft text-brand-green-dark'
                : 'border-brand-green bg-brand-green-soft/50 text-brand-green-dark hover:bg-brand-green-soft'
            } ${photos.length >= MAX_PHOTOS ? 'opacity-60 pointer-events-none' : ''}`}
          >
            <div className="inline-flex items-center gap-2">
              <Upload className="w-4 h-4" />
              <span>
                {isProcessingPhotos
                  ? 'Optimizing photos...'
                  : photos.length === 0
                    ? `Upload up to ${MAX_PHOTOS} photos (JPG, PNG, WebP)`
                    : photos.length >= MAX_PHOTOS
                      ? `Maximum ${MAX_PHOTOS} photos added`
                      : `Add more photos (${MAX_PHOTOS - photos.length} left)`}
              </span>
            </div>
            <span className="text-[11px] font-normal text-brand-muted">
              Click to browse or drag &amp; drop · Automatically resized for fast loading
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={photos.length >= MAX_PHOTOS || isProcessingPhotos}
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
          {errors.image && <p className="text-xs text-[#C63D2F]">{errors.image}</p>}

          {photos.length === 0 && (
            <div className="pt-2 border-t border-brand-border space-y-3">
              <p className="text-xs text-brand-muted">
                No photo handy? Customize the studio garment preview above:
              </p>
              <div>
                <label htmlFor="preview-sil" className="block text-xs font-semibold text-brand-ink mb-1">
                  Garment shape
                </label>
                <select
                  id="preview-sil"
                  value={silhouette}
                  onChange={(e) => setSilhouette(e.target.value as GarmentSilhouette)}
                  className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2 text-xs text-brand-ink"
                >
                  {SILHOUETTE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <span className="block text-xs font-semibold text-brand-ink mb-1.5">Colour</span>
                <div className="flex flex-wrap gap-2">
                  {SWATCH_COLORS.map((swatch) => (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => setColorHex(swatch.hex)}
                      title={swatch.name}
                      aria-label={`Select colour ${swatch.name}`}
                      className={`w-7 h-7 rounded-full border cursor-pointer ${
                        colorHex === swatch.hex ? 'ring-2 ring-brand-green ring-offset-2 border-brand-ink' : 'border-brand-border'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
