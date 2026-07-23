/**
 * Cloudinary resume URL PDF hai ya image — ye decide karne ke liye chhota helper.
 * Query string (?v=123) ko ignore karta hai.
 */
export function isPdf(url) {
  if (!url) return false;
  return url.split("?")[0].toLowerCase().endsWith(".pdf");
}
