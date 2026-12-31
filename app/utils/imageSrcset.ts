// Each list ends with the original WebP. Widths match public/images/responsive.
const widths = {
  hero: [432, 576, 720, 840, 1152, 1536],
  guide: [352, 512, 704, 960, 1200],
  category: [160, 224, 320, 448, 800],
  product: [160, 272, 352, 512, 704, 1024]
} as const

export function imageSrcset(name: string, kind: keyof typeof widths) {
  const candidates = widths[kind]
  return candidates.map((width, index) => {
    const file = index === candidates.length - 1 ? name : `responsive/${name}-${width}`
    return `/images/${file}.webp ${width}w`
  }).join(', ')
}
