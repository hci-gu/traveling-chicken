import { Button, Group, Modal, Space } from '@mantine/core'
import { useAtomValue, useSetAtom } from 'jotai'
import {
  gameStateAtom,
  updateGameStateAtom,
  sessionNumberAtom,
  playerIdAtom,
  selectedLocations,
  worldAtom,
  playerAtom,
} from '../state'
import ConfettiExplosion from 'react-confetti-explosion'

const GameOverModal = () => {
  const state = useAtomValue(gameStateAtom)
  const setGameState = useSetAtom(updateGameStateAtom)
  const setPlayerId = useSetAtom(playerIdAtom)
  const setSessionNumber = useSetAtom(sessionNumberAtom)
  const setSelectedLocations = useSetAtom(selectedLocations)
  const setWorld = useSetAtom(worldAtom)
  const setPlayer = useSetAtom(playerAtom)
  const sessionNumber = useAtomValue(sessionNumberAtom)

  const completedPresets = Math.max(0, Math.min(sessionNumber - 1, 6))

  const isFirstTime = completedPresets === 0
  const finishedAll = completedPresets === 6

  return (
    <>
      <Modal opened={state === 'GAME_OVER'} title={finishedAll ? 'All boards completed!' : 'Great job!'} centered>
        {finishedAll ? (
          <>
            You have completed all 6 boards. Thank you for playing!
            <Space h={16} />
            Feel free to play again if you'd like to revisit the boards.
            <Space h={16} />
          </>
        ) : isFirstTime ? (
          <span>
            That was the test run
            <Space h={16} />
          </span>
        ) : (
          <>
            You have done {completedPresets}/6 boards.
            <Space h={16} />
          </>
        )}
        <span>
          {finishedAll
            ? 'Press the button to restart.'
            : 'Press the button to start the next board.'}
        </span>
        <Space h={16} />
        <Group position="center">
          <Button
            onClick={() => {
              if (finishedAll) {
                // Reset progress and show intro again
                setPlayerId(null)
                setSessionNumber(0)
                setSelectedLocations([])
                setWorld([[]])
                setPlayer({ pos: { x: 0, y: 0 }, stats: {} })
                setGameState('INIT')
              } else {
                setGameState('RUNNING')
              }
            }}
          >
            {finishedAll ? 'Restart' : 'Next'}
          </Button>
          <ConfettiExplosion />
        </Group>
      </Modal>
    </>
  )
}

export default GameOverModal
