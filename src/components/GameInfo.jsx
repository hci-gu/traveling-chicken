import { useAtomValue, useSetAtom } from 'jotai'
import {
  selectedLocations,
  worldAtom,
  updateGameStateAtom,
  gameStateAtom,
} from '../state'
import styled from '@emotion/styled'
import { Button, Space, ActionIcon, Group, Divider, Card } from '@mantine/core'
import { IconTrash } from '@tabler/icons-react'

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
  const selections = useAtomValue(selectedLocations)
  const world = useAtomValue(worldAtom)
  const endGame = useSetAtom(updateGameStateAtom)
  const setSelections = useSetAtom(selectedLocations)
  const gameState = useAtomValue(gameStateAtom)

  const items = selections.map(({ x, y }, idx) => {
    const label = world?.[y]?.[x]?.label
    return { idx, x, y, label }
  })

  // Count actual locations present in world (robust if fewer than settings)
  const totalLocations = (world || []).reduce((acc, row) => {
    if (!row) return acc
    return (
      acc + row.reduce((a, cell) => a + (cell?.type === 'location' ? 1 : 0), 0)
    )
  }, 0)
  const allSelected = totalLocations > 0 && selections.length >= totalLocations

  return (
    <Container>
      <h3>Selected locations</h3>
      {items.length === 0 ? <span>None</span> : null}
      {items.length > 0 && (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {items.map(({ idx, x, y, label }) => (
              <Card
                key={`${x},${y}`}
                withBorder
                padding="xs"
                radius="sm"
                shadow="xs"
                style={{ width: 260 }}
              >
                <Group justify="space-between" wrap="nowrap">
                  <span style={{ fontWeight: 700, fontSize: 16 }}>
                    {label ?? `${x},${y}`}
                  </span>
                  <ActionIcon
                    variant="subtle"
                    color="red"
                    aria-label="Remove selection"
                    onClick={() => setSelections((prev) => prev.slice(0, idx))}
                  >
                    <IconTrash size={16} />
                  </ActionIcon>
                </Group>
              </Card>
            ))}
          </div>
          <Group gap="xs" mt="md">
            <Button
              variant="default"
              onClick={() => setSelections([])}
              size="xs"
            >
              Clear all
            </Button>
          </Group>
          <Divider my="sm" />
        </>
      )}
      {gameState === 'RUNNING' && (
        <>
          <Space h="md" />
          <Button
            color="red"
            onClick={() => endGame('GAME_OVER')}
            disabled={!allSelected}
          >
            Finish run
          </Button>
        </>
      )}
    </Container>
  )
}

export default GameInfo
