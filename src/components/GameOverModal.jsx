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
  demographicsAtom,
  resultsAtom,
} from '../state'
import ConfettiExplosion from 'react-confetti-explosion'

const bestPossibleResults = [
  17.64098632, 16.71477664, 18.01046962, 16.56719601, 19.76409195, 16.30056308,
]

const displayResults = (results) => {
  // total distance, skip first test run
  const totalDistance = results.slice(1).reduce((acc, r) => acc + r, 0)
  const perfectTotal = bestPossibleResults.reduce((acc, r) => acc + r, 0)

  return (
    <>
      <li>
        {results.map((r, i) => {
          if (i === 0) return <></>

          const percentOff =
            ((r - bestPossibleResults[i - 1]) / bestPossibleResults[i - 1]) *
            100
          return (
            <div key={i}>
              <strong>Board {i}: </strong> {r.toFixed(1)}, best possible:{' '}
              {bestPossibleResults[i - 1].toFixed(1)} ({percentOff.toFixed(2)}%
              off optimal)
            </div>
          )
        })}
      </li>
      <Space h={8} />
      <li>
        <strong>Total distance: </strong> {totalDistance.toFixed(1)} (
        {(((totalDistance - perfectTotal) / perfectTotal) * 100).toFixed(2)}%
        off optimal)
      </li>
    </>
  )
}

const GameOverModal = () => {
  const state = useAtomValue(gameStateAtom)
  const setGameState = useSetAtom(updateGameStateAtom)
  const setPlayerId = useSetAtom(playerIdAtom)
  const setSessionNumber = useSetAtom(sessionNumberAtom)
  const setSelectedLocations = useSetAtom(selectedLocations)
  const setWorld = useSetAtom(worldAtom)
  const setPlayer = useSetAtom(playerAtom)
  const setDemoGraphics = useSetAtom(demographicsAtom)
  const sessionNumber = useAtomValue(sessionNumberAtom)
  const results = useAtomValue(resultsAtom)

  const completedPresets = Math.max(0, Math.min(sessionNumber - 1, 6))

  const isFirstTime = completedPresets === 0
  const finishedAll = completedPresets === 6

  return (
    <>
      <Modal
        opened={state === 'GAME_OVER'}
        title={finishedAll ? 'All boards completed!' : 'Great job!'}
        centered
      >
        {finishedAll ? (
          <>
            You have completed all 6 boards. Thank you for playing!
            <Space h={16} />
            {displayResults(results)}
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
                setDemoGraphics({ age: null, gender: null })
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
