import faviconSvgRaw from '~/assets/icons/favicon.svg?raw'

export function createFaviconDataUri(fill: string): string {
  const svg = faviconSvgRaw.replace('fill="currentColor"', `fill="${fill}"`)
  const encodedSvg = encodeURIComponent(svg).replace(/'/g, '%27').replace(/"/g, '%22')

  return `data:image/svg+xml,${encodedSvg}`
}
