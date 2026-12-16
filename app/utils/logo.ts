import logoSvgRaw from '~/assets/icons/logo.svg?raw'

export function createLogoDataUri(color: string): string {
  const svg = logoSvgRaw.replace('stroke="currentColor"', `stroke="${color}"`)
  const encodedSvg = encodeURIComponent(svg).replace(/'/g, '%27').replace(/"/g, '%22')

  return `data:image/svg+xml,${encodedSvg}`
}
