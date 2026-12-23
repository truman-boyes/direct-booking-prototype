import { useEffect, useState } from 'react'
import { DEFAULT_GUESTS, isOpen, MAX_GUESTS, type Stay } from './pricing'
import { mostBooked, suggestedStays } from './stays'

export type Screen = 'home' | 'dates' | 'quote' | 'friend' | 'back' | 'checkout' | 'booked'
const SCREENS: Screen[] = ['home', 'dates', 'quote', 'friend', 'back', 'checkout', 'booked']

interface Place {
  screen: Screen
  stay: Stay
  guests: number
}

/** Lasts for this visit: dates someone else booked in the meantime. */
const VISIT = 'trip'
/** Lasts between visits: the address to reopen, set only once the guest saves the home. */
const SAVED = 'saved-trip'

const loadTaken = (): Stay | null => JSON.parse(sessionStorage.getItem(VISIT) ?? 'null')

const defaultStay = (taken: Stay | null): Stay => {
  const { start, end } = mostBooked(suggestedStays(taken))
  return { start, end }
}

export const linkTo = (screen: Screen, { start, end }: Stay, guests: number) =>
  `#/${screen}?in=${start}&out=${end}&guests=${guests}`

function readPlace(taken: Stay | null): Place {
  const [path, query] = location.hash.replace(/^#\/?/, '').split('?')
  const screen = SCREENS.find((s) => s === path) ?? 'home'
  const params = new URLSearchParams(query)
  const stay = { start: params.get('in') ?? '', end: params.get('out') ?? '' }
  const asked = Number(params.get('guests'))
  const guests = Number.isInteger(asked) && asked >= 1 && asked <= MAX_GUESTS ? asked : DEFAULT_GUESTS
  // A return visit may point at dates that are gone. Everywhere else needs an open stay.
  const wasReal = isOpen(stay)
  const usable = wasReal && (screen === 'back' || isOpen(stay, taken))
  if (usable) return { screen, stay, guests }
  return wasReal && screen !== 'home' && screen !== 'dates'
    ? { screen: 'back', stay, guests }
    : { screen: screen === 'dates' ? 'dates' : 'home', stay: defaultStay(taken), guests }
}

function firstPlace(taken: Stay | null): Place {
  const saved = localStorage.getItem(SAVED)
  const isNewVisit = sessionStorage.getItem(VISIT) === null
  if (saved && isNewVisit && !location.hash) history.replaceState(null, '', saved)
  return readPlace(taken)
}

/** The page address holds the screen, dates and guests, so a shared link opens the same trip. */
export function useTrip() {
  const [taken, setTaken] = useState(loadTaken)
  const [place, setPlace] = useState(() => firstPlace(taken))
  const [saved, setSaved] = useState(() => localStorage.getItem(SAVED) !== null)

  useEffect(() => {
    sessionStorage.setItem(VISIT, JSON.stringify(taken))
  }, [taken])

  // A saved home remembers the last dates and guests on screen.
  useEffect(() => {
    if (saved) localStorage.setItem(SAVED, linkTo('back', place.stay, place.guests))
    else localStorage.removeItem(SAVED)
  }, [saved, place])

  useEffect(() => {
    const sync = () => setPlace(readPlace(taken))
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [taken])

  const go = (screen: Screen, stay: Stay = place.stay, { replace = false, guests = place.guests } = {}) => {
    const clean = { start: stay.start, end: stay.end }
    history[replace ? 'replaceState' : 'pushState'](null, '', linkTo(screen, clean, guests))
    setPlace({ screen, stay: clean, guests })
  }

  return {
    ...place,
    taken,
    suggested: suggestedStays(taken),
    go,
    setGuests: (guests: number) => go(place.screen, place.stay, { replace: true, guests }),
    saved,
    setSaved,
    startOver() {
      setTaken(null)
      setSaved(false)
      history.pushState(null, '', '#/home')
      setPlace({ screen: 'home', stay: defaultStay(null), guests: DEFAULT_GUESTS })
    },
    comeBack(datesTaken: boolean) {
      setTaken(datesTaken ? place.stay : null)
      go('back')
    },
  }
}

export type Trip = ReturnType<typeof useTrip>
