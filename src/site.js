import catalog from './catalog.json'
import copy from './copy.json'
import metadata from './routes.json'

export { catalog, copy, metadata }
export const name = 'Bloemed Pharmaceuticals'
export const address = '17, Radhe Park, Near Asho Palav, Vatva, Ahmedabad-382440 Gujarat (India)'
export const map = 'https://maps.google.com/maps?q=' + encodeURIComponent(address)
export const areas = Object.entries(catalog.categories)
export const pageHref = slug => '/' + slug + '.html'
export const assetHref = path => '/' + path.replace(/^\//, '')
export const pageSlug = pathname => {
  const slug = pathname.replace(/^\//, '').replace(/\/$/, '').replace(/\.(html|shtml)$/, '')
  return !slug || slug === 'home' ? 'index' : Object.hasOwn(metadata, slug) ? slug : '404'
}
export const canonicalPath = slug => slug === 'index' ? '/' : slug + '.html'
