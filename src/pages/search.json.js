import { articles } from '../lib/blog.js'

export function GET() {
  return Response.json(articles.map(({ title, category, date, url, body }) =>
    ({title,category,date,url,body:body.replace(/<!--[\s\S]*?-->/g,'')})))
}
