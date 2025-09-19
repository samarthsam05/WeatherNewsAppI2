export function weatherCategory(tempC: number): 'cold' | 'hot' | 'cool' {
  if (tempC <= 10) return 'cold';
  if (tempC >= 30) return 'hot';
  return 'cool';
}

export function keywordsForCategory(cat: 'cold' | 'hot' | 'cool') {
  switch (cat) {
    case 'cold':
      return 'depression sadness crisis tragedy';
    case 'hot':
      return 'fear danger attack threat';
    case 'cool':
    default:
      return 'success victory happiness celebration';
  }
}
