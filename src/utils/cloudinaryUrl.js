const CLOUDINARY_UPLOAD_SEGMENT = '/image/upload/';

function isSafeImageUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('./')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isCloudinaryUrl(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url.trim());
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'res.cloudinary.com' ||
        parsed.hostname.endsWith('.res.cloudinary.com')) &&
      parsed.pathname.includes(CLOUDINARY_UPLOAD_SEGMENT)
    );
  } catch {
    return false;
  }
}

export function buildCloudinaryUrl(url, { width = 480, height = 360, crop = 'fill' } = {}) {
  if (!isCloudinaryUrl(url)) return url || '';

  const trimmed = url.trim();
  const idx = trimmed.indexOf(CLOUDINARY_UPLOAD_SEGMENT);
  const prefix = trimmed.slice(0, idx + CLOUDINARY_UPLOAD_SEGMENT.length);
  const rest = trimmed.slice(idx + CLOUDINARY_UPLOAD_SEGMENT.length);

  // Avoid double-injecting if transforms are already present before version/public_id
  const transforms = [
    'f_auto',
    'q_auto',
    crop ? `c_${crop}` : null,
    crop === 'fill' ? 'g_auto' : null,
    width ? `w_${width}` : null,
    height ? `h_${height}` : null,
  ]
    .filter(Boolean)
    .join(',');

  return `${prefix}${transforms}/${rest}`;
}

export function buildProductImageProps(
  imageUrl,
  {
    widths = [320, 480, 640],
    aspectRatio = 4 / 3,
    sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  } = {}
) {
  if (!imageUrl) {
    return { src: '', srcSet: undefined, sizes: undefined };
  }

  if (!isCloudinaryUrl(imageUrl)) {
    return {
      src: isSafeImageUrl(imageUrl) ? imageUrl.trim() : '',
      srcSet: undefined,
      sizes: undefined,
    };
  }

  const sortedWidths = [...widths].sort((a, b) => a - b);
  const fallbackWidth = sortedWidths[Math.floor(sortedWidths.length / 2)] || 480;

  const srcSet = sortedWidths
    .map((w) => {
      const h = Math.round(w / aspectRatio);
      return `${buildCloudinaryUrl(imageUrl, { width: w, height: h, crop: 'fill' })} ${w}w`;
    })
    .join(', ');

  return {
    src: buildCloudinaryUrl(imageUrl, {
      width: fallbackWidth,
      height: Math.round(fallbackWidth / aspectRatio),
      crop: 'fill',
    }),
    srcSet,
    sizes,
  };
}