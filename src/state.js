import { atom } from 'jotai'
import { atomWithStorage } from 'jotai/utils'
import Alea from 'alea'
import { cellInfoForPos } from './utils'
import palettes from 'nice-color-palettes'

export const playerIdAtom = atomWithStorage('playerId', null)
export const selectedLocations = atom([])
export const sessionNumberAtom = atomWithStorage('sessionNumber', 0)

export const settingsAtom = atomWithStorage('settings', {
  size: 16,
  locationCount: 10,
})

export const gameStateAtom = atom('INIT')
export const playerActionsAtom = atom([])
export const updateGameStateAtom = atom(null, (get, set, state) => {
  const sessionNumber = get(sessionNumberAtom)
  const prng = get(randomAtom)
  const settings = get(settingsAtom)
  switch (state) {
    case 'INIT':
      set(gameStateAtom, state)
      break
    case 'RUNNING':
      set(randomAtom, sessionNumber)
      set(playerAtom, defaultPlayerState(settings, prng))
      set(playerActionsAtom, [])
      // Reset selected locations when starting/restarting a run
      set(selectedLocations, [])
      set(gameStateAtom, state)
      break
    case 'GAME_OVER':
      set(sessionNumberAtom, sessionNumber + 1)
      set(gameStateAtom, state)
      break
  }
})

export const randomAtom = atom(
  () => new Alea(1),
  (_get, set, seed) => new Alea(seed)
)

const defaultPlayerState = ({ size }, prng) => {
  const x = Math.floor(prng() * size)
  const y = Math.floor(prng() * size)

  return {
    pos: {
      x,
      y,
    },
    stats: {},
  }
}
export const playerAtom = atom({
  pos: {
    x: 0,
    y: 0,
  },
  stats: {},
})

export const worldAtom = atom([[]])

export const generateWorldAtom = atom(null, (get, set, _) => {
  const playerPos = get(playerAtom).pos
  const prng = get(randomAtom)
  const settings = get(settingsAtom)
  const cells = Array.from({ length: settings.size }, () =>
    Array.from({ length: settings.size }, () => ({ type: 'empty' }))
  )

  // place out locations
  const locations = []
  const seen = new Set()
  const maxAttempts = settings.size * settings.size * 10
  let attempts = 0

  while (locations.length < settings.locationCount && attempts < maxAttempts) {
    let x, y
    do {
      x = Math.floor(prng() * settings.size)
      y = Math.floor(prng() * settings.size)
      attempts++
    } while (
      !cellInfoForPos(cells, { x, y }, settings.size, playerPos)[0] &&
      attempts < maxAttempts
    )

    if (attempts >= maxAttempts) break

    const key = `${x},${y}`
    if (seen.has(key)) continue

    seen.add(key)
    locations.push({ x, y })
  }

  // Assign labels A, B, C... to locations in discovery order and colors from a palette
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const colors = [
    ...palettes[Math.floor(prng() * palettes.length)],
    ...palettes[Math.floor(prng() * palettes.length)],
  ]
  locations.forEach(({ x, y }, idx) => {
    const color = colors[idx % colors.length] || '#040F16'
    cells[y][x] = {
      type: 'location',
      label: letters[idx] || String(idx + 1),
      color,
    }
  })

  set(worldAtom, cells)
})
