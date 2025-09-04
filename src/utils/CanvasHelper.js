// Simple color helpers to convert HEX -> HSL and build CSS hsl()
const clamp = (v, min, max) => Math.max(min, Math.min(max, v))
const hexToRgb = (hex) => {
  if (!hex) return null
  let h = hex.replace('#', '')
  if (h.length === 3)
    h = h
      .split('')
      .map((c) => c + c)
      .join('')
  const num = parseInt(h, 16)
  if (Number.isNaN(num)) return null
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  }
}
const rgbToHsl = (r, g, b) => {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b)
  let h, s
  const l = (max + min) / 2
  if (max === min) {
    h = s = 0
  } else {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0)
        break
      case g:
        h = (b - r) / d + 2
        break
      default:
        h = (r - g) / d + 4
    }
    h /= 6
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  }
}
const hexToHsl = (hex) => {
  const rgb = hexToRgb(hex)
  if (!rgb) return { h: 210, s: 10, l: 50 }
  return rgbToHsl(rgb.r, rgb.g, rgb.b)
}
const hslToCss = (h, s, l) =>
  `hsl(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%)`

class CanvasHelper {
  constructor(canvasRef) {
    this.canvasRef = canvasRef
    this.context = canvasRef.current.getContext('2d')
  }

  draw(
    cells,
    player,
    settings,
    hoveredLocation,
    selectedLocations,
    suppressLastHoverX
  ) {
    if (!cells.length || !cells[0].length) return
    const canvasSize = Math.min(window.innerHeight, window.innerWidth) - 32
    this.cellSize = Math.round(canvasSize / settings.size)
    this.context.clearRect(
      0,
      0,
      settings.size * this.cellSize,
      settings.size * this.cellSize
    )
    this.drawWorld(cells, player.pos, settings)
    // draw faint grid lines above world tiles
    this.drawGrid(settings.size)
    // fade selected locations so arrows stand out
    if (Array.isArray(selectedLocations) && selectedLocations.length > 0) {
      this.drawSelectedFade(cells, selectedLocations)
    }
    this.drawPlayer({ pos: player.pos })

    // draw route arrows, from player to each selected location in order
    if (Array.isArray(selectedLocations) && selectedLocations.length > 0) {
      this.drawPathArrows(player.pos, selectedLocations)
    }

    // draw hover indicator last so it appears above everything
    if (
      hoveredLocation &&
      hoveredLocation.x != null &&
      hoveredLocation.y != null
    ) {
      const { x, y } = hoveredLocation
      // only show hover for actual locations
      if (cells[y] && cells[y][x] && cells[y][x].type === 'location') {
        const list = Array.isArray(selectedLocations) ? selectedLocations : []
        const idx = list.findIndex((p) => p.x === x && p.y === y)
        if (idx >= 0) {
          // Hovering a selected location: mark this and all after with X
          for (let i = idx; i < list.length; i++) {
            // if we are suppressing, skip last element to avoid immediate X on new selection
            if (suppressLastHoverX && i === list.length - 1) continue
            const p = list[i]
            this.drawHoverX(p.x, p.y)
          }
        } else {
          // Not selected: show standard hover circle
          this.drawHoverCircle(x, y)
        }
      }
    }
  }

  drawGrid(size) {
    const cellSize = this.cellSize
    const ctx = this.context
    ctx.save()
    ctx.strokeStyle = 'rgba(0,0,0,0.12)'
    ctx.lineWidth = 1
    ctx.beginPath()
    // vertical lines
    for (let x = 0; x <= size; x++) {
      const px = Math.round(x * cellSize) + 0.5
      ctx.moveTo(px, 0)
      ctx.lineTo(px, size * cellSize)
    }
    // horizontal lines
    for (let y = 0; y <= size; y++) {
      const py = Math.round(y * cellSize) + 0.5
      ctx.moveTo(0, py)
      ctx.lineTo(size * cellSize, py)
    }
    ctx.stroke()
    ctx.restore()
  }

  drawWorld(cells, playerPos, { size }) {
    const cellSize = this.cellSize
    const ctx = this.context

    // make the whole field of off white
    ctx.fillStyle = '#F5F5F5'
    ctx.fillRect(0, 0, size * cellSize, size * cellSize)

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (cells[y][x].type === 'location') {
          const cell = cells[y][x]
          const base = hexToHsl(cell.color || '#6b7280') // fallback slate-500
          // Build a light background and darker text variant
          const bgS = clamp(Math.round(base.s * 0.45), 20, 55)
          const bgL = clamp(base.l + 35, 78, 92)
          const textS = clamp(Math.round(Math.max(base.s, 40)), 40, 85)
          const textL = clamp(base.l - 25, 18, 35)
          const bgCss = hslToCss(base.h, bgS, bgL)
          const textCss = hslToCss(base.h, textS, textL)

          ctx.fillStyle = bgCss
          ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize)
          // draw label centered if available
          if (cell.label) {
            ctx.save()
            ctx.fillStyle = textCss
            ctx.font = `${Math.floor(cellSize * 0.6)}px sans-serif`
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText(
              cell.label,
              x * cellSize + cellSize / 2,
              y * cellSize + cellSize / 2
            )
            ctx.restore()
          }
        } else {
          const item = cells[y][x].item
          if (item === 'food') {
            // draw food as slightly smaller than the cell size with borderRadius
            ctx.fillStyle = '#4caf50'
            ctx.beginPath()
            ctx.roundRect(
              x * cellSize + 1,
              y * cellSize + 1,
              cellSize - 2,
              cellSize - 2,
              4
            )
            ctx.fill()
          } else if (item === 'water') {
            ctx.fillStyle = '#2196f3'
            ctx.beginPath()
            ctx.roundRect(
              x * cellSize + 1,
              y * cellSize + 1,
              cellSize - 2,
              cellSize - 2,
              4
            )
            ctx.fill()
          }
        }
      }
    }
  }

  drawSelectedFade(cells, selectedLocations) {
    const ctx = this.context
    const cellSize = this.cellSize
    ctx.save()
    ctx.fillStyle = 'rgba(255,255,255,0.42)'
    for (const loc of selectedLocations) {
      const { x, y } = loc || {}
      if (
        x == null ||
        y == null ||
        !cells[y] ||
        !cells[y][x] ||
        cells[y][x].type !== 'location'
      )
        continue
      ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize)
    }
    ctx.restore()
  }

  drawPlayer({ pos }) {
    const cellSize = this.cellSize
    // translate player position to canvas coordinates
    const x = pos.x * cellSize
    const y = pos.y * cellSize
    const ctx = this.context

    ctx.beginPath()
    ctx.fillStyle = '#B80C09'
    ctx.beginPath()
    ctx.roundRect(x + 1, y + 1, cellSize - 2, cellSize - 2, 4)
    ctx.fill()
  }

  drawHoverCircle(cellX, cellY) {
    const cellSize = this.cellSize
    const ctx = this.context
    const centerX = cellX * cellSize + cellSize / 2
    const centerY = cellY * cellSize + cellSize / 2
    const radius = Math.max(6, (cellSize / 2) * 0.8)

    ctx.save()
    ctx.beginPath()
    ctx.lineWidth = Math.max(2, cellSize * 0.08)
    ctx.strokeStyle = '#FFD700'
    ctx.shadowColor = 'rgba(0,0,0,0.35)'
    ctx.shadowBlur = 4
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
  }

  drawHoverX(cellX, cellY) {
    const cellSize = this.cellSize
    const ctx = this.context
    const centerX = cellX * cellSize + cellSize / 2
    const centerY = cellY * cellSize + cellSize / 2
    const half = Math.max(6, (cellSize / 2) * 0.7)

    ctx.save()
    ctx.beginPath()
    ctx.lineWidth = Math.max(2, cellSize * 0.1)
    ctx.strokeStyle = '#FF5252'
    ctx.lineCap = 'round'
    // diagonal 1
    ctx.moveTo(centerX - half, centerY - half)
    ctx.lineTo(centerX + half, centerY + half)
    // diagonal 2
    ctx.moveTo(centerX + half, centerY - half)
    ctx.lineTo(centerX - half, centerY + half)
    ctx.stroke()
    ctx.restore()
  }

  drawPathArrows(playerPos, locations) {
    const ctx = this.context
    const cellSize = this.cellSize
    const toCenter = (p) => ({
      x: p.x * cellSize + cellSize / 2,
      y: p.y * cellSize + cellSize / 2,
    })

    let from = toCenter(playerPos)

    ctx.save()
    ctx.strokeStyle = '#FF9800'
    ctx.fillStyle = '#FF9800'

    for (const loc of locations) {
      if (loc?.x == null || loc?.y == null) continue
      const to = toCenter(loc)
      this.canvas_arrow(from.x, from.y, to.x, to.y, Math.max(8, cellSize * 0.2))
      from = to
    }
    ctx.restore()
  }

  canvas_arrow(fromx, fromy, tox, toy, r = 8) {
    var context = this.context
    var x_center = tox
    var y_center = toy

    var angle
    var x
    var y

    context.beginPath()
    context.moveTo(fromx, fromy)
    context.lineTo(tox, toy)
    context.lineWidth = 3
    context.stroke()
    context.closePath()

    context.beginPath()

    angle = Math.atan2(toy - fromy, tox - fromx)
    x = r * Math.cos(angle) + x_center
    y = r * Math.sin(angle) + y_center

    context.moveTo(x, y)

    angle += Math.PI / 1.5
    x = r * Math.cos(angle) + x_center
    y = r * Math.sin(angle) + y_center

    context.lineTo(x, y)

    angle += Math.PI / 1.5
    x = r * Math.cos(angle) + x_center
    y = r * Math.sin(angle) + y_center

    context.lineTo(x, y)
    context.closePath()
    context.lineWidth = 3
    context.stroke()
    context.fill()
  }
}

export default CanvasHelper
