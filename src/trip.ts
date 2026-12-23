import { useEffect, useState } from 'react'
import { isOpen, sameStay, type Stay } from './pricing'
import { cardStays, mostBooked, suggestedStays } from './stays'

export type Screen = 'home' | 'dates' | 'quote' | 'friend' | 'back' | 'checkout' | 'booked'
const SCREENS: Screen[] = ['home', 'dates', 'quote', 'friend', 'back', 'checkout', 'booked']

interface Place {
  screen: Screen
  stay: Stay
}

interface Memory {
  /** Dates the guest picked in the calendar. */
  own: Stay | null
  /** Dates someone else booked in the meantime. */
  taken: Stay | null
}

const EMPTY: Memory = { own: null, taken: null }
const KEY = 'trip'

function loadMemory(): Memory {
  try {
    return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(KEY) ?? '{}') }
  } catch {
    return EMPTY
  }
}

const defaultStay = (taken: Stay | null): Stay => {
  const { start, end } = mostBooked(suggestedStays(taken))
  return { start, end }
}

export const linkTo = (screen: Screen, { start, end }: Stay) => `#/${screen}?in=${start}&out=${end}`

function readPlace(taken: Stay | null): Place {
  const [path, query] = location.hash.replace(/^#\/?/, '').split('?')
  const screen = SCREENS.find((s) => s === path) ?? 'home'
  const params = new URLSearchParams(query)
  const stay = { start: params.get('in') ?? '', end: params.get('out') ?? '' }
  // A return visit may point at dates that are gone. Everywhere else needs an open stay.
  const usable = isOpen(stay) && (screen === 'back' || isOpen(stay, taken))
  if (usable) return { screen, stay }
  const wasReal = isOpen(stay)
  return wasReal && screen !== 'home' && screen !== 'dates'
    ? { screen: 'back', stay }
    : { screen: screen === 'dates' ? 'dates' : 'home', stay: defaultStay(taken) }
}

/** The page address holds the screen and dates, so a shared link opens the same trip. */
export function useTrip() {
  const [memory, setMemory] = useState(loadMemory)
  const [place, setPlace] = useState(() => readPlace(memory.taken))

  useEffect(() => {
    sessionStorage.setItem(KEY, JSON.stringify(memory))
  }, [memory])

  useEffect(() => {
    const sync = () => setPlace(readPlace(memory.taken))
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [memory.taken])

  // Dates that aren't a suggested stay must be the guest's own, even if they came from a link.
  const suggested = suggestedStays(memory.taken)
  const isSuggested = suggested.some((s) => sameStay(s, place.stay))
  const own = !isSuggested && isOpen(place.stay, memory.taken) ? place.stay : memory.own
  useEffect(() => {
    if (!sameStay(own, memory.own)) setMemory((m) => ({ ...m, own }))
  }, [own, memory.own])

  const go = (screen: Screen, stay: Stay = place.stay, { replace = false } = {}) => {
    const clean = { start: stay.start, end: stay.end }
    history[replace ? 'replaceState' : 'pushState'](null, '', linkTo(screen, clean))
    setPlace({ screen, stay: clean })
  }

  return {
    ...place,
    own: own && isOpen(own, memory.taken) ? own : null,
    taken: memory.taken,
    suggested,
    go,
    /** Dates picked in the calendar get their own card, unless one of the cards already has them. */
    chooseOwn(stay: Stay) {
      if (!cardStays(suggested).some((s) => sameStay(s, stay))) setMemory((m) => ({ ...m, own: stay }))
      go('dates', stay, { replace: true })
    },
    startOver() {
      setMemory(EMPTY)
      history.pushState(null, '', '#/home')
      setPlace({ screen: 'home', stay: defaultStay(null) })
    },
    comeBack(datesTaken: boolean) {
      setMemory((m) => ({ ...m, taken: datesTaken ? place.stay : null }))
      go('back')
    },
  }
}

export type Trip = ReturnType<typeof useTrip>
