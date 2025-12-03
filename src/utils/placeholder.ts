// Simple SVG placeholder for movie posters
export const getMoviePlaceholder = () => {
  const svg = `
    <svg width="300" height="450" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#1f2937"/>
      <text x="50%" y="40%" font-family="Arial, sans-serif" font-size="18" fill="#9ca3af" text-anchor="middle" dy=".3em">No Image</text>
      <text x="50%" y="60%" font-family="Arial, sans-serif" font-size="14" fill="#6b7280" text-anchor="middle" dy=".3em">Movie Poster</text>
      <rect x="75" y="100" width="150" height="200" fill="none" stroke="#6b7280" stroke-width="2" stroke-dasharray="5,5"/>
    </svg>
  `;
  
  return `data:image/svg+xml;base64,${btoa(svg)}`;
};

// Fallback static placeholder for when all else fails
export const STATIC_PLACEHOLDER = 'data:image/svg+xml;charset=utf-8,%3Csvg width="300" height="450" xmlns="http://www.w3.org/2000/svg"%3E%3Crect width="100%25" height="100%25" fill="%231f2937"/%3E%3Ctext x="50%25" y="50%25" font-family="Arial, sans-serif" font-size="18" fill="%239ca3af" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E';