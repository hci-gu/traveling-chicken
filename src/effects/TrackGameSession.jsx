import { useAtom, useAtomValue } from 'jotai'
import { useEffect } from 'react'
import {
  gameStateAtom,
  playerActionsAtom,
  playerAtom,
  playerIdAtom,
  selectedLocations,
  sessionNumberAtom,
  settingsAtom,
} from '../state'
import * as analytics from '../utils/analytics'

const TrackGameSession = () => {
  const state = useAtomValue(gameStateAtom)
  const sessionNumber = useAtomValue(sessionNumberAtom)
  const settings = useAtomValue(settingsAtom)
  const [_, setPlayerActions] = useAtom(playerActionsAtom)
  const playerId = useAtomValue(playerIdAtom)

  useEffect(() => {
    if (state === 'GAME_OVER') {
      setPlayerActions((actions) => {
        const startPos = actions.find((a) => a.type === 'init')?.pos

        const distance = actions.reduce(
          (acc, action) => {
            if (action.type === 'location') {
              const dx = action.pos.x - (acc.lastPos?.x || 0)
              const dy = action.pos.y - (acc.lastPos?.y || 0)
              acc.total += Math.sqrt(dx * dx + dy * dy)
              acc.lastPos = action.pos
            }
            return acc
          },
          { total: 0, lastPos: startPos }
        ).total

        analytics.trackSession({
          playerId,
          timestamp: Date.now(),
          playerActions: actions,
          distance,
          settings,
          sessionNumber,
        })
        return []
      })
    }
  }, [state, settings, playerId])

  return null
}

export default TrackGameSession
