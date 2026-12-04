// Reduz a imagem no navegador antes de enviar (site leve e upload rápido no 4G)
const MAX_BYTES = 5 * 1024 * 1024

/**
 * Redimensiona para no máximo `maxPx` no maior lado e converte para WebP (ou JPEG se o navegador não fizer WebP).
 * Lança erro se o navegador não conseguir ler o arquivo (ex.: HEIC em alguns aparelhos) ou se ficar > 5 MB.
 * @returns {Promise<Blob>}
 */
export async function resizeImage(file, maxPx = 1600) {
  if (typeof createImageBitmap !== 'function') throw new Error('Navegador sem suporte a imagem')
  const bmp = await createImageBitmap(file)            // falha em formatos que o navegador não lê
  const scale = Math.min(1, maxPx / Math.max(bmp.width, bmp.height))
  const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  canvas.getContext('2d').drawImage(bmp, 0, 0, w, h)
  bmp.close?.()
  const toBlob = (type, q) => new Promise((res) => canvas.toBlob(res, type, q))
  let blob = await toBlob('image/webp', 0.82)
  if (!blob || blob.type !== 'image/webp') blob = await toBlob('image/jpeg', 0.85) // Safari antigo
  if (!blob) throw new Error('Não foi possível converter a imagem')
  if (blob.size > MAX_BYTES) throw new Error('Imagem maior que 5 MB')
  return blob
}
