import axios from 'axios'
import { useEffect, useState } from 'react'

const VITE_API_URL = import.meta.env.VITE_API_URL
const VITE_API_KEY = import.meta.env.VITE_API_KEY
const DB_NAME = import.meta.env.VITE_DB_NAME

const ignorePlayers = []

// Best-effort device detection for analytics. Guarded for SSR.
export const getDeviceInfo = () => {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return { type: 'unknown' }
  }

  const ua = navigator.userAgent || ''
  const platform = navigator.platform || ''

  // OS detection
  const os = /Windows/i.test(ua)
    ? 'Windows'
    : /Android/i.test(ua)
    ? 'Android'
    : /iPhone|iPad|iPod/i.test(ua)
    ? 'iOS'
    : /Mac OS X|Macintosh/i.test(ua)
    ? 'macOS'
    : /Linux/i.test(ua)
    ? 'Linux'
    : 'Unknown'

  // Browser detection (basic)
  let browser = 'Unknown'
  if (/Edg\//.test(ua)) browser = 'Edge'
  else if (/OPR\//.test(ua)) browser = 'Opera'
  else if (/Chrome\//.test(ua)) browser = 'Chrome'
  else if (/Safari\//.test(ua) && !/Chrome\//.test(ua)) browser = 'Safari'
  else if (/Firefox\//.test(ua)) browser = 'Firefox'

  const isTablet = /iPad|Tablet/i.test(ua)
  const isMobile = /Mobi|Android/i.test(ua) && !isTablet
  const type = isTablet ? 'tablet' : isMobile ? 'mobile' : 'desktop'

  return {
    type,
    os,
    browser,
    userAgent: ua,
    platform,
  }
}

export const trackSession = async (data) => {
  const response = await axios.post(
    `${VITE_API_URL}/${DB_NAME}/sessions/data`,
    data,
    {
      headers: {
        'x-api-key': VITE_API_KEY,
      },
    }
  )
  return response.data
}

export const getSessions = async () => {
  const response = await axios.get(`${VITE_API_URL}/${DB_NAME}/sessions/data`, {
    headers: {
      'x-api-key': VITE_API_KEY,
    },
  })
  return response.data
}

export const useSessions = () => {
  const [sessions, setSessions] = useState([])

  useEffect(() => {
    getSessions().then((sessions) =>
      setSessions(
        sessions
          .filter((session) => session.playerActions.length > 0)
          .filter((session) => session.settings.foodCount === 20)
          .filter((session) => !ignorePlayers.includes(session.playerId))
          .map((session) => {
            const firstAction = session.playerActions[0]
            const lastAction =
              session.playerActions[session.playerActions.length - 1]
            return {
              ...session,
              duration: (lastAction.timestamp - firstAction.timestamp) / 1000,
            }
          })
          .filter((session) => session.duration < 2000)
      )
    )
  }, [])

  console.log(sessions)

  return sessions
}
