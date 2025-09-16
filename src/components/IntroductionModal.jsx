import {
  Button,
  Card,
  Checkbox,
  Group,
  Modal,
  Space,
  Title,
  NumberInput,
  Radio,
  Text,
} from '@mantine/core'
import { useAtom, useAtomValue, useSetAtom } from 'jotai'
import { useMemo, useState } from 'react'
import {
  gameStateAtom,
  playerIdAtom,
  sessionNumberAtom,
  updateGameStateAtom,
  demographicsAtom,
} from '../state'
import { v4 as uuidv4 } from 'uuid'
import { IconSettings } from '@tabler/icons-react'
import SettingsModal from './SettingsModal'

const TermsStep = ({ onNext }) => {
  const [accepted, setAccepted] = useState(false)

  return (
    <>
      This is an online game used for data collection in a research project at
      the University of Padua, Italy and the University of Gothenburg, Sweden.
      <br></br>
      <br></br>
      Your participation is entirely voluntary and takes about five minutes. You
      may stop playing the game and leave any time you like. We will ask about
      your age and sex and record your actions in the game. The data will be
      collected and used in accordance with the GDPR regulation of the European
      Union.
      <br></br>
      <br></br>
      <Group position="center">
        <Group>
          <Checkbox value={accepted} onChange={() => setAccepted(!accepted)} />I
          agree to these terms
        </Group>
      </Group>
      <Space h={16} />
      <Group position="center">
        <Button disabled={!accepted} onClick={() => onNext()}>
          Continue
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

const DemographicsStep = ({ onBack, onSubmit }) => {
  const [demographics, setDemographics] = useAtom(demographicsAtom)
  const [age, setAge] = useState(demographics?.age ?? '')
  const [gender, setGender] = useState(demographics?.gender ?? '')

  const canSubmit = useMemo(() => {
    const n = Number(age)
    return Number.isFinite(n) && n >= 5 && n <= 120 && !!gender
  }, [age, gender])

  return (
    <>
      <Space h={8} />
      <Space h={16} />
      <NumberInput
        label="Age of player:"
        placeholder="Enter your age"
        min={5}
        max={120}
        value={age}
        onChange={setAge}
        withAsterisk
      />
      <Space h={12} />
      <Radio.Group
        label="Gender of player"
        value={gender}
        onChange={setGender}
        withAsterisk
      >
        <Group mt="xs">
          <Radio value="female" label="Female" />
          <Radio value="male" label="Male" />
          <Radio value="other" label="Other" />
          <Radio value="prefer-not-to-say" label="Prefer not to say" />
        </Group>
      </Radio.Group>
      <Space h={16} />
      <Group position="apart">
        <Button variant="subtle" onClick={onBack}>
          Back
        </Button>
        <Button
          disabled={!canSubmit}
          onClick={() => {
            setDemographics({ age: Number(age), gender })
            onSubmit()
          }}
        >
          Start
        </Button>
      </Group>
    </>
  )
}

const IntroductionModal = () => {
  const [settingsVisible, setSettingsVisible] = useState(false)
  const [step, setStep] = useState('decide') // decide | terms | demographics
  const state = useAtomValue(gameStateAtom)
  const [playerId, setPlayerId] = useAtom(playerIdAtom)
  const setSessionNumber = useSetAtom(sessionNumberAtom)
  const setGameState = useSetAtom(updateGameStateAtom)

  const handleNewPlayer = () => {
    setPlayerId(null)
    setSessionNumber(0)
  }

  const startGame = (reset = false) => {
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
            <Title>Setup</Title>
            {/* <Button variant="subtle" onClick={() => setSettingsVisible(true)}>
              <IconSettings />
            </Button> */}
          </Group>
          {playerId == null ? (
            step === 'terms' ? (
              <DemographicsStep
                onBack={() => setStep('decide')}
                onSubmit={() => startGame(true)}
              />
            ) : (
              <TermsStep onNext={() => setStep('terms')} />
            )
          ) : step === 'terms' ? (
            <DemographicsStep
              onBack={() => setStep('decide')}
              onSubmit={() => startGame(true)}
            />
          ) : step === 'decide' ? (
            <ReturningPlayerContent
              callback={(isNewPlayer) => {
                if (isNewPlayer) {
                  handleNewPlayer()
                  setStep('terms')
                } else {
                  startGame(false)
                }
              }}
            />
          ) : (
            <TermsStep onNext={() => setStep('terms')} />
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
