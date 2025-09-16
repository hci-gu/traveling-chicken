import styled from '@emotion/styled'
import { useAtomValue, useSetAtom } from 'jotai'
import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import GenerateWorld from './effects/GenerateWorld'
import {
  gameStateAtom,
  settingsAtom,
  worldAtom,
  consumeLocationAtom,
  playerAtom,
  playerActionsAtom,
} from './state'
import CanvasHelper from './utils/CanvasHelper'
import IntroductionModal from './components/IntroductionModal'
import GameOverModal from './components/GameOverModal'
import TrackGameSession from './effects/TrackGameSession'

const Container = styled.div`
  width: 100%;
  height: 100vh;

  > canvas {
    display: block;
    margin: 16px auto;
  }
`

const Canvas = () => {
  const canvasRef = useRef()
  const canvasHelper = useMemo(
    () => (canvasRef.current ? new CanvasHelper(canvasRef) : null),
    [canvasRef.current]
  )
  const state = useAtomValue(gameStateAtom)
  const cells = useAtomValue(worldAtom)
  const settings = useAtomValue(settingsAtom)
  const player = useAtomValue(playerAtom)
  const [hovered, setHovered] = useState(null)
  const consumeLocation = useSetAtom(consumeLocationAtom)

  useEffect(() => {
    if (state !== 'RUNNING') return
    canvasHelper?.draw(cells, player, settings, hovered)
  }, [canvasHelper, cells, player, settings, hovered])

  // translate mouse position to grid cell
  const getCellFromEvent = useCallback(
    (e) => {
      const canvas = canvasRef.current
      if (!canvas) return null
      const rect = canvas.getBoundingClientRect()
      const scaleX = canvas.width / rect.width
      const scaleY = canvas.height / rect.height
      const x = (e.clientX - rect.left) * scaleX
      const y = (e.clientY - rect.top) * scaleY
      const cellSize = Math.round(
        (Math.min(window.innerHeight, window.innerWidth) - 32) / settings.size
      )
      const cx = Math.floor(x / cellSize)
      const cy = Math.floor(y / cellSize)
      if (cx < 0 || cy < 0 || cx >= settings.size || cy >= settings.size)
        return null
      return { x: cx, y: cy }
    },
    [settings.size]
  )

  const onMouseMove = useCallback(
    (e) => {
      const cell = getCellFromEvent(e)
      if (!cell) {
        if (hovered) setHovered(null)
        return
      }
      // only hover locations
      if (cells[cell.y] && cells[cell.y][cell.x]?.type === 'location') {
        const isSame = hovered && hovered.x === cell.x && hovered.y === cell.y
        if (!isSame) setHovered(cell)
      } else if (hovered) {
        setHovered(null)
      }
    },
    [cells, getCellFromEvent, hovered]
  )

  const onClick = useCallback(
    (e) => {
      const cell = getCellFromEvent(e)
      if (cell && cells[cell.y] && cells[cell.y][cell.x]?.type === 'location') {
        // Move player to location and consume it
        consumeLocation(cell)
      }
    },
    [cells, getCellFromEvent, consumeLocation]
  )

  const size = Math.min(window.innerHeight, window.innerWidth) - 32

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      onMouseMove={onMouseMove}
      onMouseLeave={() => setHovered(null)}
      onClick={onClick}
    />
  )
}

const DebugShowActions = () => {
  const actions = useAtomValue(playerActionsAtom)

  return (
    <div>
      <h3>Player Actions</h3>
      <ul>
        {actions.map((action, index) => (
          <li key={index}>{JSON.stringify(action)}</li>
        ))}
      </ul>
    </div>
  )
}

const App = () => {
  return (
    <>
      <Container>
        <Canvas />
      </Container>
      <DebugShowActions />
      <GenerateWorld />
      <TrackGameSession />
      <IntroductionModal />
      <GameOverModal />
    </>
  )
}

export default App
