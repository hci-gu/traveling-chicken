import { Button, Group, Modal, Space } from '@mantine/core'
import { useAtomValue, useSetAtom } from 'jotai'
import { gameStateAtom, updateGameStateAtom } from '../state'
import ConfettiExplosion from 'react-confetti-explosion'

const GameOverModal = () => {
  const state = useAtomValue(gameStateAtom)
  const setGameState = useSetAtom(updateGameStateAtom)

  return (
    <>
      <Modal opened={state === 'GAME_OVER'} title="Done" centered>
        Great job! Press the restart button to go again.
        <Space h={16} />
        <Group position="center">
          <Button onClick={() => setGameState('RUNNING')}>Restart</Button>
          <ConfettiExplosion />
        </Group>
      </Modal>
    </>
  )
}

export default GameOverModal
