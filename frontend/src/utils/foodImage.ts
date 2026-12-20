import { DonationResponse } from '../types';

export function getFoodImageUrl(donation: Pick<DonationResponse, 'imagePath' | 'title' | 'foodCategory'>): string {
  if (donation.imagePath && donation.imagePath.trim().length > 0) {
    return `${import.meta.env.VITE_API_BASE_URL || ''}${donation.imagePath}`;
  }

  const title = (donation.title || '').toLowerCase();
  if (title.includes('salad') || title.includes('garden') || title.includes('vegetable tray')) return '/images/food/salad-bowls.jpg';
  if (title.includes('sandwich') || title.includes('wrap')) return '/images/food/sandwiches-wraps.jpg';
  if (title.includes('sweet') || title.includes('mithai') || title.includes('ladoo')) return '/images/food/dairy-sweets.jpg';
  if (title.includes('biryani') || title.includes('pulao')) return '/images/food/biryani.jpg';
  if (title.includes('thali') || title.includes('box')) return '/images/food/thali-boxes.jpg';
  if (title.includes('buffet') || title.includes('brunch')) return '/images/food/buffet-surplus.jpg';
  if (title.includes('rice') || title.includes('dal') || title.includes('packaged')) return '/images/food/packaged-rice.jpg';
  if (title.includes('fruit') || title.includes('apple') || title.includes('produce')) return '/images/food/fruit-platters.jpg';
  if (title.includes('bakery') || title.includes('bread') || title.includes('croissant') || title.includes('bun')) {
    return '/images/food/bakery.jpg';
  }

  switch (donation.foodCategory) {
    case 'BAKERY':
      return '/images/food/bakery.jpg';
    case 'PACKAGED_FOOD':
      return '/images/food/packaged-rice.jpg';
    case 'FRUITS_VEGETABLES':
      return '/images/food/fruit-platters.jpg';
    case 'COOKED_FOOD':
    default:
      return '/images/food/biryani.jpg';
  }
}
