import { useAtom, useAtomValue, useSetAtom } from 'jotai'
import { useEffect } from 'react'
import {
  gameStateAtom,
  playerActionsAtom,
  playerAtom,
  playerIdAtom,
  selectedLocations,
  sessionNumberAtom,
  settingsAtom,
  worldAtom,
  updateGameStateAtom,
} from '../state'
import * as analytics from '../utils/analytics'

const TrackGameSession = () => {
  const state = useAtomValue(gameStateAtom)
  const sessionNumber = useAtomValue(sessionNumberAtom)
  const settings = useAtomValue(settingsAtom)
  const [_, setPlayerActions] = useAtom(playerActionsAtom)
  const playerId = useAtomValue(playerIdAtom)
  const setPlayerId = useSetAtom(playerIdAtom)
  const setSessionNumber = useSetAtom(sessionNumberAtom)
  const setSelectedLocations = useSetAtom(selectedLocations)
  const setWorld = useSetAtom(worldAtom)
  const setPlayer = useSetAtom(playerAtom)
  const setGameState = useSetAtom(updateGameStateAtom)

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
        // Clear actions after tracking
        const nextActions = []

        // If the user has completed the 6 predefined boards (sessionNumber >= 7)
        // we now show a thank-you message in the GameOverModal instead of
        // instantly resetting progress here. Reset is handled by the modal's
        // Restart button for better UX.

        return nextActions
      })
    }
  }, [state, settings, playerId])

  return null
}

export default TrackGameSession
