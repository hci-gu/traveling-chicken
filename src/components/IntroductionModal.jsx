import {
  Button,
  Card,
  Checkbox,
  Group,
  Modal,
  Space,
  Title,
} from '@mantine/core'
import { useAtom, useAtomValue, useSetAtom } from 'jotai'
import { useState } from 'react'
import {
  gameStateAtom,
  playerIdAtom,
  sessionNumberAtom,
  updateGameStateAtom,
} from '../state'
import { v4 as uuidv4 } from 'uuid'
import { IconSettings } from '@tabler/icons-react'
import SettingsModal from './SettingsModal'

const FirstTimeContent = ({ callback }) => {
  const [accepted, setAccepted] = useState(false)

  return (
    <>
      Welcome to this game! Our goal is to test the performance of humans versus
      AI. The objective is simple: Try to find the shortest route that travels
      to all locations.
      <br></br>
      <br></br>
      All locations are marked from A-J and randomly places, the red square is
      your starting position. Click on a location to select it as the next
      destination.
      <br></br>
      <br></br>
      Please note that we will be recording
      <ul>
        <li>Your selections</li>
        <li>length of your sessions</li>
      </ul>
      We only record your actions in the game, and nothing outside of it.
      <br></br>
      <br></br>
      If you agree with these terms, let's get started! Good luck!
      <Group position="center">
        <Group>
          <Checkbox value={accepted} onChange={() => setAccepted(!accepted)} />I
          agree
        </Group>
      </Group>
      <Space h={16} />
      <Group position="center">
        <Button disabled={!accepted} onClick={() => callback(true)}>
          Start
        </Button>
      </Group>
    </>
  )
}

const ReturningPlayerContent = ({ callback }) => {
  return (
    <>
      Welcome back! Is it still the same person playing or do you want to
      restart as a new player?
      <Space h={16} />
      <Group>
        <Button onClick={() => callback(false)}>Still the same person</Button>
        <Button color="red" onClick={() => callback(true)}>
          No, start as a new player
        </Button>
      </Group>
    </>
  )
}

const IntroductionModal = () => {
  const [settingsVisible, setSettingsVisible] = useState(false)
  const state = useAtomValue(gameStateAtom)
  const [playerId, setPlayerId] = useAtom(playerIdAtom)
  const setSessionNumber = useSetAtom(sessionNumberAtom)
  const setGameState = useSetAtom(updateGameStateAtom)

  const handleNewPlayer = () => {
    setPlayerId(null)
    setSessionNumber(0)
  }

  const handleStart = (reset = false) => {
    if (reset) {
      setSessionNumber(0)
      setPlayerId(uuidv4())
    }
    setGameState('RUNNING')
  }

  console.log('modal', state)

  return (
    <>
      <Modal
        opened={state === 'INIT'}
        onClose={() => {}}
        title="Introduction"
        size="lg"
      >
        <Card>
          <Group>
            <Title>Welcome!</Title>
            {/* <Button variant="subtle" onClick={() => setSettingsVisible(true)}>
              <IconSettings />
            </Button> */}
          </Group>
          {playerId == null ? (
            <FirstTimeContent callback={handleStart} />
          ) : (
            <ReturningPlayerContent
              callback={(isNewPlayer) => {
                if (isNewPlayer) {
                  handleNewPlayer()
                } else {
                  handleStart(false)
                }
              }}
            />
          )}
        </Card>
      </Modal>
      <SettingsModal
        opened={settingsVisible}
        close={() => setSettingsVisible(false)}
      />
    </>
  )
}

export default IntroductionModal
