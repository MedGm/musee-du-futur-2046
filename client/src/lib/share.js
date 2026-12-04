export function publicUrl(href) {
  const page = new URL(href)
  const path = page.hash.split('?')[0]
  const route = /^#\/fiche\/[a-z0-9-]+$/.test(path) ? path : '#/'
  return page.origin + page.pathname + route
}

export function destinations(title, url) {
  const text = title + ' — un musée des réussites de l’Humanité, de 2006 à 2046.'
  const enc = encodeURIComponent
  return [
    { name: 'Mastodon', text, href: 'https://mastodonshare.com/?text=' + enc(text) + '&url=' + enc(url) },
    { name: 'Bluesky', text, href: 'https://bsky.app/intent/compose?text=' + enc(text + ' ' + url) },
    { name: 'LinkedIn', href: 'https://www.linkedin.com/sharing/share-offsite/?url=' + enc(url) },
  ]
}
