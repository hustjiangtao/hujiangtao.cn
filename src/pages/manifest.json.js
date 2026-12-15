import config from '../../site.config.mjs'
import manifest from '../lib/manifest.json'

export function GET() {
  return Response.json({ ...manifest, name: config.title, short_name: config.title })
}
