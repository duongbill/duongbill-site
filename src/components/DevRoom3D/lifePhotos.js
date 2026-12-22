import galleryItems from '@/components/GallerySection/galleryItems.json';

// Self-introduction photos (the gallery's "dating" folder) + a portrait for the nightstand frame.
export const LIFE_PHOTOS = galleryItems
  .map((i) => i.image)
  .filter((src) => src.includes('/media/gallery/dating/') && /\.(jpe?g|png|webp)$/i.test(src));
export const PORTRAIT_PHOTO = '/media/gallery/dbill/dbill-1.jpg';
// Family photo in a stand-up frame on the desk.
export const FAMILY_PHOTO = '/media/gallery/family/family-1.jpg';

/**
 * 560px webp thumbnail of a gallery photo (public/media/gallery/thumbs/<name>.webp).
 * The originals are ~0.5–1 MB each; polaroids in 3D and photo strips only need the small one.
 */
export function thumbOf(src) {
  const name = src.split('/').pop().replace(/\.(jpe?g|png|webp)$/i, '');
  return `/media/gallery/thumbs/${name}.webp`;
}
export const LIFE_THUMBS = LIFE_PHOTOS.map(thumbOf);
export const PORTRAIT_THUMB = thumbOf(PORTRAIT_PHOTO);
export const FAMILY_THUMB = thumbOf(FAMILY_PHOTO);
