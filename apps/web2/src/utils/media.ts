/* ============================================================================
 * utils/media.ts · 媒体文件鉴权 URL 助手
 *
 * 背景：/api/files/* 走鉴权中间件（非白名单），<img>/<video>/<audio>/<a>
 * 无法带 Authorization 头，服务端 main.py 已支持 ?token= query 兜底
 * （L682-685）。前端拼 URL 时统一走本函数，一次带全，杜绝 broken image。
 * ========================================================================== */

import { tokenStore } from '@/api/http'

/**
 * 给 /api/files/* URL 追加当前 token 作为 query 参数。
 * 非 /api/files/ 路径原样返回（如外部 CDN、data URI）。
 * 已带 token= 的 URL 不重复追加。
 */
export function authFileUrl(url: string | undefined | null): string {
  if (!url) return ''
  if (url.startsWith('http') || url.startsWith('data:')) return url
  if (!url.startsWith('/api/files/')) return url
  if (url.includes('token=')) return url  // 防重复
  const tok = tokenStore.get()
  if (!tok) return url
  const sep = url.includes('?') ? '&' : '?'
  return `${url}${sep}token=${encodeURIComponent(tok)}`
}
