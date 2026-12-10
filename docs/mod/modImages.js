// 把 docs/mod 目录下的图片交给 Vite 处理。
// 构建后返回的是带 hash 且已经拼好 base 的真实 URL，dev 下也能正确解析，
// 避免在 readthedocs 上因为直接写文件名（相对路径）而 404。
const images = import.meta.glob('./**/*.{png,jpg,jpeg,webp,gif,svg,avif}', {
  eager: true,
  query: '?url',
  import: 'default'
})

const MOD_ROOT = '/docs/mod'

/**
 * 解析 frontmatter 里的 image.imgsrc
 * @param {string} pageUrl VitePress 的 page.url，例如 /docs/mod/cs/cselect/
 * @param {string} imgsrc  frontmatter 里写的文件名，例如 ./penguin.png
 * @returns {string} 可直接使用的图片 URL，找不到时返回空字符串
 */
export function resolveModImage(pageUrl, imgsrc) {
  if (!imgsrc) return ''

  const src = String(imgsrc).trim()
  // 外链、data URI、已经是以 / 开头的路径（public 资源）都原样返回
  if (/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(src) || src.startsWith('data:') || src.startsWith('/')) {
    return src
  }

  const name = src.replace(/^\.?\//, '')
  const dir =
    typeof pageUrl === 'string' && pageUrl.startsWith(MOD_ROOT)
      ? pageUrl.slice(MOD_ROOT.length).replace(/^\/+|\/+$/g, '')
      : ''

  // 1. 优先用「当前页面所在目录 + 文件名」精确匹配
  const direct = `./${dir ? `${dir}/` : ''}${name}`
  if (images[direct]) return images[direct]

  // 2. 退而求其次：按文件名在全站 mod 图片里找
  const matched = Object.keys(images).find(
    (key) => key === `./${name}` || key.endsWith(`/${name}`)
  )

  return matched ? images[matched] : ''
}
