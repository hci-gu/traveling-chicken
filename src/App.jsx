import styled from '@emotion/styled'
import { useAtomValue, useSetAtom } from 'jotai'
import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import GenerateWorld from './effects/GenerateWorld'
import {
  gameStateAtom,
  settingsAtom,
  worldAtom,
  selectedLocations,
  playerAtom,
} from './state'
import CanvasHelper from './utils/CanvasHelper'
import IntroductionModal from './components/IntroductionModal'
import GameInfo from './components/GameInfo'
import GameOverModal from './components/GameOverModal'

const Container = styled.div`
  width: 100%;
  height: 100vh;
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  ${({ singleColumn }) => singleColumn && 'grid-template-columns: 1fr;'}

  > canvas {
    margin-top: 16px;
    margin-left: 16px;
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
  const pushSelected = useSetAtom(selectedLocations)
  const selections = useAtomValue(selectedLocations)
  const [suppressLastHoverX, setSuppressLastHoverX] = useState(false)
  const suppressTimerRef = useRef(null)

  useEffect(() => {
    if (state !== 'RUNNING') return
    canvasHelper?.draw(
      cells,
      player,
      settings,
      hovered,
      selections,
      suppressLastHoverX
    )
  }, [
    canvasHelper,
    cells,
    player,
    settings,
    hovered,
    selections,
    suppressLastHoverX,
  ])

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
        // placeholder click handler
        // eslint-disable-next-line no-console
        console.log('Location clicked:', cell)
        // determine action based on current selections
        const idx = selections.findIndex(
          (p) => p.x === cell.x && p.y === cell.y
        )

        if (idx >= 0 && idx === selections.length - 1) {
          // undo last
          pushSelected((prev) => prev.slice(0, -1))
          setSuppressLastHoverX(false)
        } else if (idx >= 0) {
          // truncate from clicked
          pushSelected((prev) => prev.slice(0, idx))
          setSuppressLastHoverX(false)
        } else {
          // add new selection and suppress hover X briefly to avoid confusion
          pushSelected((prev) => [...prev, cell])
          setSuppressLastHoverX(true)
          if (suppressTimerRef.current) clearTimeout(suppressTimerRef.current)
          suppressTimerRef.current = setTimeout(() => {
            setSuppressLastHoverX(false)
            suppressTimerRef.current = null
          }, 450)
        }
      }
    },
    [cells, getCellFromEvent, pushSelected, selections]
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

const App = () => {
  return (
    <>
      <Container>
        <Canvas />
        <GameInfo />
      </Container>
      <GenerateWorld />
      <IntroductionModal />
      <GameOverModal />
    </>
  )
}

export default App
