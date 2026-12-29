// Where a floating window is: { x, y, width, height } in pixels of the browser window
// (view: { width, height }). It never leaves the screen.
export const MIN_WIDTH = 320
export const MIN_HEIGHT = 180

const clamp = (value, min, max) => Math.max(min, Math.min(value, max))

export function firstBox(view) {
  const width = Math.min(820, view.width - 24)
  const height = Math.min(460, Math.round(view.height * 0.6))
  return fitBox({ x: Math.round((view.width - width) / 2), y: Math.round((view.height - height) / 3), width, height }, view)
}

export function fitBox(box, view) {
  const width = Math.min(box.width, view.width)
  const height = Math.min(box.height, view.height)
  return { x: clamp(box.x, 0, view.width - width), y: clamp(box.y, 0, view.height - height), width, height }
}

export const moveBox = (box, dx, dy, view) => fitBox({ ...box, x: box.x + dx, y: box.y + dy }, view)

// edge: the sides that move, such as "e" or "nw".
export function resizeBox(box, edge, dx, dy, view) {
  let left = box.x
  let top = box.y
  let right = box.x + box.width
  let bottom = box.y + box.height
  if (edge.includes('w')) left = clamp(left + dx, 0, right - MIN_WIDTH)
  if (edge.includes('e')) right = clamp(right + dx, left + MIN_WIDTH, view.width)
  if (edge.includes('n')) top = clamp(top + dy, 0, bottom - MIN_HEIGHT)
  if (edge.includes('s')) bottom = clamp(bottom + dy, top + MIN_HEIGHT, view.height)
  return { x: left, y: top, width: right - left, height: bottom - top }
}
