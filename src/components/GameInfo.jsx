import { useAtomValue, useSetAtom } from 'jotai'
import { worldAtom, updateGameStateAtom, gameStateAtom } from '../state'
import styled from '@emotion/styled'
import { Button, Space } from '@mantine/core'

const Container = styled.div`
  display: flex;
  flex-direction: column;

  padding: 1rem;

  span {
    font-size: 18px;
  }

  > div {
    display: flex;
    align-items: center;

    > div {
      width: 100%;
    }
  }
`

const GameInfo = () => {
  const world = useAtomValue(worldAtom)
  const endGame = useSetAtom(updateGameStateAtom)
  const gameState = useAtomValue(gameStateAtom)

  // Count remaining locations in the world
  const remaining = (world || []).reduce((acc, row) => {
    if (!row) return acc
    return (
      acc + row.reduce((a, cell) => a + (cell?.type === 'location' ? 1 : 0), 0)
    )
  }, 0)

  return (
    <Container>
      <h3>Run status</h3>
      <span>Locations left: {remaining}</span>
      {gameState === 'RUNNING' && (
        <>
          <Space h="md" />
          <Button
            color="red"
            onClick={() => endGame('GAME_OVER')}
            disabled={remaining > 0}
          >
            Finish run
          </Button>
        </>
      )}
    </Container>
  )
}

export default GameInfo
