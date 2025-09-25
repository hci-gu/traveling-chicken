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
  Flex,
} from '@mantine/core'
import { useAtom, useAtomValue, useSetAtom } from 'jotai'
import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import {
  gameStateAtom,
  playerIdAtom,
  sessionNumberAtom,
  updateGameStateAtom,
  demographicsAtom,
  introductionStepAtom,
} from '../state'
import { v4 as uuidv4 } from 'uuid'
import { IconSettings } from '@tabler/icons-react'
import SettingsModal from './SettingsModal'
import { useLocation } from 'react-router-dom'

const TermsStep = ({ onNext }) => {
  const [accepted, setAccepted] = useState(false)
  const location = useLocation()
  const isChildRoute = location.pathname === '/child'

  return (
    <>
      This is an online game used for data collection in a research project at
      the University of Padua, Italy and the University of Gothenburg, Sweden.
      <br></br>
      <br></br>
      {isChildRoute
        ? "Participation is entirely voluntary and takes about five minutes. Players may stop playing the game and leave whenever they like. We will ask about the player's age and sex and record their actions in the game. The data will be collected and used in accordance with the GDPR regulation of the European Union."
        : 'Your participation is entirely voluntary and takes about five minutes. You may stop playing the game and leave any time you like. We will ask about your age and sex and record your actions in the game. The data will be collected and used in accordance with the GDPR regulation of the European Union.'}
      <br></br>
      <br></br>
      The data being collected is the following:
      <ul>
        <li>Age and gender (specified in next step)</li>
        <li>Actions in the game</li>
        <li>Type of device and browser (e.g. phone/tablet, Chrome/Firefox)</li>
        <li>Time taken to complete the game</li>
        <li>Approximate location (country) based on IP address</li>
      </ul>
      <Group position="center">
        <Flex align="center" gap="xs">
          <Checkbox value={accepted} onChange={() => setAccepted(!accepted)} />
          {isChildRoute
            ? 'I am the parent of a child who wants to play the Apple-picking game and I have signed a separate document giving my consent'
            : 'I agree to these terms'}
        </Flex>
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

const HowToPlayStep = ({ onBack, onNext }) => {
  return (
    <>
      <Text>
        The objective of the game is simple: apples have fallen to the ground
        from an apple tree and you are asked to pick them up as efficiently as
        possible. The red circle shows your current position and you can walk to
        any apple and pick it up by clicking on it. Try to pick all apples,
        while minimizing the total distance of your walk.
        <br></br>
        <br></br>
        The first game you play will be a test round for you to get familiar
        with the mechanics. After that, you will be presented with six different
        layouts to play through. Good luck!
      </Text>
      <Space h={16} />
      <Group position="apart">
        <Button variant="subtle" onClick={onBack}>
          Back
        </Button>
        <Button onClick={() => onNext()}>Start</Button>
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

const DemographicsStep = ({ onBack, onNext }) => {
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
            onNext()
          }}
        >
          Next
        </Button>
      </Group>
    </>
  )
}

const textForStep = (step) => {
  switch (step) {
    case 'decide':
    case 'terms':
      return 'Welcome'
    case 'demographics':
      return 'A few questions about you'
    case 'howto':
      return 'How to play'
    default:
      return ''
  }
}

const IntroductionModal = () => {
  const [settingsVisible, setSettingsVisible] = useState(false)
  const [step, setStep] = useAtom(introductionStepAtom)
  const state = useAtomValue(gameStateAtom)
  const [playerId, setPlayerId] = useAtom(playerIdAtom)
  const setDemographics = useSetAtom(demographicsAtom)
  const setSessionNumber = useSetAtom(sessionNumberAtom)
  const setGameState = useSetAtom(updateGameStateAtom)

  const handleNewPlayer = () => {
    setPlayerId(null)
    setSessionNumber(0)
    setDemographics({ age: null, gender: null })
  }

  const startGame = (reset = false) => {
    if (reset) {
      setSessionNumber(0)
      setPlayerId(uuidv4())
    }
    setGameState('RUNNING')
  }

  useLayoutEffect(() => {
    if (playerId && step === 'terms') {
      setStep('decide')
    }
  }, [playerId, step])

  return (
    <>
      <Modal opened={state === 'INIT'} onClose={() => {}} title="" size="lg">
        <Card>
          <Group pb="md">
            <Title>{textForStep(step)}</Title>
          </Group>
          {step === 'decide' && (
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
          )}
          {step == 'terms' && (
            <TermsStep onNext={() => setStep('demographics')} />
          )}
          {step == 'demographics' && (
            <DemographicsStep
              onBack={() => setStep('decide')}
              onNext={() => setStep('howto')}
            />
          )}
          {step == 'howto' && (
            <HowToPlayStep
              onBack={() => setStep('demographics')}
              onNext={() => startGame(true)}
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
