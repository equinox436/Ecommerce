// ============================================================
// Image utilities — primary image resolution, URL helpers
// ============================================================

import type { ProductImage } from '../types/product';

export const PLACEHOLDER_IMAGE = '/placeholder.svg';

/**
 * Get the primary image URL for a product.
 *
 * Priority:
 * 1. Image marked as `isPrimary`
 * 2. Image with lowest `order`
 * 3. First image in the array
 * 4. Placeholder image
 */
export function getPrimaryImageUrl(images?: ProductImage[]): string {
  if (!images || images.length === 0) {
    return PLACEHOLDER_IMAGE;
  }

  const sorted = [...images].sort((a, b) => {
    // Primary images first
    if (a.isPrimary && !b.isPrimary) return -1;
    if (!a.isPrimary && b.isPrimary) return 1;
    // Then sort by order
    return (a.order ?? 0) - (b.order ?? 0);
  });

  return sorted[0]?.url ?? PLACEHOLDER_IMAGE;
}

/**
 * Get the primary ProductImage object.
 */
export function getPrimaryImage(images?: ProductImage[]): ProductImage | undefined {
  if (!images || images.length === 0) return undefined;

  const sorted = [...images].sort((a, b) => {
    if (a.isPrimary && !b.isPrimary) return -1;
    if (!a.isPrimary && b.isPrimary) return 1;
    return (a.order ?? 0) - (b.order ?? 0);
  });

  return sorted[0];
}

/**
 * Get all product images sorted by order/priority.
 */
export function getSortedImages(images?: ProductImage[]): ProductImage[] {
  if (!images || images.length === 0) return [];

  return [...images].sort((a, b) => {
    if (a.isPrimary && !b.isPrimary) return -1;
    if (!a.isPrimary && b.isPrimary) return 1;
    return (a.order ?? 0) - (b.order ?? 0);
  });
}

/**
 * Validate a file for image upload.
 * Returns null if valid, or an error message string if invalid.
 */
export function validateImageFile(file: File): string | null {
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
  const MAX_SIZE = 5 * 1024 * 1024; // 5MB

  if (!ALLOWED_TYPES.includes(file.type)) {
    return `"${file.name}" has invalid type. Allowed: JPG, PNG, WebP`;
  }

  if (file.size > MAX_SIZE) {
    return `"${file.name}" is too large. Maximum size is 5MB`;
  }

  return null;
}

/**
 * Format file size for display.
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}