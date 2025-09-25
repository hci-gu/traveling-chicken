import { atom } from 'jotai'
import { atomWithStorage } from 'jotai/utils'
import Alea from 'alea'
import { cellInfoForPos } from './utils'
import palettes from 'nice-color-palettes'

// Predefined boards used for sessions 1..6 (after the first randomized test run).
// Each board defines an explicit player starting position and 8 location coords.
// NOTE: these boards assume the default settings.size === 8 and locationCount === 8.
// If settings change, these boards may need adjustment.
const predefinedBoards = [
  {
    playerPos: { x: 5, y: 1 },
    locations: [
      { x: 0, y: 1 },
      { x: 4, y: 1 },
      { x: 0, y: 4 },
      { x: 4, y: 4 },
      { x: 3, y: 5 },
      { x: 6, y: 5 },
      { x: 2, y: 6 },
      { x: 1, y: 7 },
    ],
  },
  {
    playerPos: { x: 0, y: 2 },
    locations: [
      { x: 6, y: 2 },
      { x: 4, y: 4 },
      { x: 2, y: 5 },
      { x: 6, y: 5 },
      { x: 0, y: 6 },
      { x: 3, y: 6 },
      { x: 4, y: 6 },
      { x: 6, y: 6 },
    ],
  },
  {
    playerPos: { x: 6, y: 5 },
    locations: [
      { x: 0, y: 1 },
      { x: 2, y: 2 },
      { x: 3, y: 2 },
      { x: 6, y: 2 },
      { x: 0, y: 3 },
      { x: 1, y: 3 },
      { x: 4, y: 4 },
      { x: 3, y: 7 },
    ],
  },
  {
    playerPos: { x: 5, y: 5 },
    locations: [
      { x: 5, y: 1 },
      { x: 1, y: 2 },
      { x: 2, y: 3 },
      { x: 4, y: 3 },
      { x: 5, y: 3 },
      { x: 2, y: 4 },
      { x: 1, y: 6 },
      { x: 3, y: 6 },
    ],
  },
  {
    playerPos: { x: 4, y: 1 },
    locations: [
      { x: 6, y: 1 },
      { x: 1, y: 2 },
      { x: 5, y: 2 },
      { x: 3, y: 4 },
      { x: 0, y: 5 },
      { x: 4, y: 6 },
      { x: 6, y: 6 },
      { x: 0, y: 7 },
    ],
  },
  {
    playerPos: { x: 6, y: 1 },
    locations: [
      { x: 2, y: 1 },
      { x: 4, y: 1 },
      { x: 2, y: 2 },
      { x: 0, y: 3 },
      { x: 3, y: 3 },
      { x: 5, y: 5 },
      { x: 6, y: 5 },
      { x: 5, y: 7 },
    ],
  },
]

export const introductionStepAtom = atom('terms') // decide | terms | demographics | howto
export const playerIdAtom = atomWithStorage('playerId', null)
export const selectedLocations = atom([])
export const sessionNumberAtom = atomWithStorage('sessionNumber', 0)
export const demographicsAtom = atomWithStorage('demographics', {
  age: null,
  gender: null,
})

export const settingsAtom = atomWithStorage('settings', {
  size: 8,
  locationCount: 8,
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

      // If this is the very first session (sessionNumber === 0), keep the
      // randomized test run behavior. For subsequent sessions (1..6)
      // use predefined boards. If sessionNumber is beyond available presets,
      // wrap around using modulo.
      if (sessionNumber === 0) {
        const newPlayerState = defaultPlayerState(settings, prng)
        set(playerAtom, newPlayerState)
        set(playerActionsAtom, [
          { type: 'init', pos: newPlayerState.pos, timestamp: Date.now() },
        ])
        // Reset selected locations when starting/restarting a run
        set(selectedLocations, [])
      } else {
        const presetIndex = (sessionNumber - 1) % predefinedBoards.length
        const preset = predefinedBoards[presetIndex]
        // Ensure positions are within current settings.size; if not, fall back to random
        const inBounds = (p) =>
          p &&
          p.x >= 0 &&
          p.y >= 0 &&
          p.x < settings.size &&
          p.y < settings.size

        if (preset && inBounds(preset.playerPos)) {
          set(playerAtom, { pos: preset.playerPos, stats: {} })
          set(playerActionsAtom, [
            { type: 'init', pos: preset.playerPos, timestamp: Date.now() },
          ])
          // Build world grid with preset locations
          const cells = Array.from({ length: settings.size }, () =>
            Array.from({ length: settings.size }, () => ({ type: 'empty' }))
          )
          preset.locations.forEach(({ x, y }) => {
            if (inBounds({ x, y })) {
              cells[y][x] = { type: 'location', color: '#B0DB43' }
            }
          })
          set(worldAtom, cells)
          set(selectedLocations, [])
        } else {
          // Fallback to randomized placement if preset invalid for current settings
          const newPlayerState = defaultPlayerState(settings, prng)
          set(playerAtom, newPlayerState)
          set(playerActionsAtom, [
            { type: 'init', pos: newPlayerState.pos, timestamp: Date.now() },
          ])
          set(selectedLocations, [])
        }
      }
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
export const consumeLocationAtom = atom(null, (get, set, pos) => {
  if (!pos) return
  const cells = get(worldAtom)
  const settings = get(settingsAtom)
  const { x, y } = pos
  if (
    x == null ||
    y == null ||
    x < 0 ||
    y < 0 ||
    x >= settings.size ||
    y >= settings.size ||
    !cells[y] ||
    !cells[y][x] ||
    cells[y][x].type !== 'location'
  ) {
    return
  }

  // Move player
  const player = get(playerAtom)
  set(playerAtom, { ...player, pos: { x, y } })
  // Consume the location (set to empty)
  const newCells = cells.map((row, yy) =>
    row.map((cell, xx) => (yy === y && xx === x ? { type: 'empty' } : cell))
  )
  set(playerActionsAtom, (actions) => [
    ...actions,
    { type: 'location', pos: { x, y }, timestamp: Date.now() },
  ])
  set(worldAtom, newCells)

  // If no locations remain, end the game automatically
  setTimeout(() => {
    const remaining = newCells.reduce((acc, row) => {
      if (!row) return acc
      return (
        acc +
        row.reduce((a, cell) => a + (cell?.type === 'location' ? 1 : 0), 0)
      )
    }, 0)
    if (remaining === 0) {
      set(updateGameStateAtom, 'GAME_OVER')
    }
  }, 10)
})

export const generateWorldAtom = atom(null, (get, set, _) => {
  const playerPos = get(playerAtom).pos
  const prng = get(randomAtom)
  const settings = get(settingsAtom)
  const currentWorld = get(worldAtom) || [[]]

  // If the world already contains locations (e.g., a predefined board was
  // set in updateGameStateAtom), do not overwrite it.
  const hasLocations = currentWorld.some((row) =>
    row?.some((cell) => cell?.type === 'location')
  )
  if (hasLocations) return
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

  locations.forEach(({ x, y }) => {
    cells[y][x] = {
      type: 'location',
      color: '#B0DB43',
    }
  })

  set(worldAtom, cells)
})

export const resultsAtom = atom([])
