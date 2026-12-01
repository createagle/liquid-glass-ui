/**
 * Framework-free fullscreen image lightbox, shared by the React surfaces
 * (ImageDisplay's preview mode) and the imperative ones (the tiptap content
 * renderer's raw <img>s, the mind map viewer's SVG images) so every
 * "查看图片" affordance opens the identical overlay. Click anywhere or press
 * Escape to close.
 */
export function openImageFullscreen(url: string, alt = ""): void {
  const overlay = document.createElement("div")
  overlay.className =
    "fixed inset-0 z-[9999] flex cursor-zoom-out items-center justify-center bg-black/80 p-4 backdrop-blur-sm"

  const image = document.createElement("img")
  image.loading = "lazy"
  image.decoding = "async"
  image.src = url
  image.alt = alt
  image.className = "max-h-full max-w-full rounded-md object-contain"
  overlay.appendChild(image)

  const close = () => {
    document.removeEventListener("keydown", onKeyDown)
    overlay.remove()
  }
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.stopPropagation()
      close()
    }
  }

  overlay.addEventListener("click", close)
  document.addEventListener("keydown", onKeyDown)
  document.body.appendChild(overlay)
}
