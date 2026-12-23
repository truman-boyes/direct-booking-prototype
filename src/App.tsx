import { ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Calendar } from './screens/Calendar'
import { Booked, Checkout } from './screens/Checkout'
import { ComeBack } from './screens/ComeBack'
import { Friend } from './screens/Friend'
import { Listing } from './screens/Listing'
import { Quote } from './screens/Quote'
import { useTrip } from './trip'

const SCREENS = {
  home: Listing, dates: Calendar, quote: Quote, friend: Friend, back: ComeBack, checkout: Checkout, booked: Booked,
}

export function App() {
  const trip = useTrip()
  const [menuOpen, setMenuOpen] = useState(false)
  const Current = SCREENS[trip.screen]

  const jumps = [
    ['Start over', trip.startOver],
    ['Open as a friend', () => trip.go('friend')],
    ['Come back, still open', () => trip.comeBack(false)],
    ['Come back, dates taken', () => trip.comeBack(true)],
  ] as const

  // Move screen readers to the new screen, but not on first load.
  const screen = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  useEffect(() => {
    if (!first.current) screen.current?.focus()
    first.current = false
  }, [trip.screen])

  return (
    <div className="flex h-dvh flex-col bg-muted lg:flex-row lg:items-center lg:justify-center lg:gap-16">
      {/* For reviewers. Not part of the design. */}
      <nav aria-label="Prototype menu" className="relative z-30 shrink-0 bg-foreground text-background lg:w-72 lg:bg-transparent lg:text-foreground">
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          className="flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 text-sm lg:hidden"
        >
          Prototype menu <ChevronDown className={`size-4 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
        </button>
        <div className={`${menuOpen ? 'absolute' : 'hidden'} inset-x-0 top-full bg-foreground px-5 pb-5 lg:static lg:block lg:bg-transparent lg:p-0`}>
          <p className="hidden font-heading text-2xl font-semibold lg:block">Direct booking prototype</p>
          <p className="py-2 text-sm leading-relaxed opacity-80 lg:py-4">
            Dana is planning a cabin trip for four. The home, town, prices, reviews and booking history are made up. Use these
            to jump around.
          </p>
          <ul>
            {jumps.map(([label, jump]) => (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => {
                    jump()
                    setMenuOpen(false)
                  }}
                  className="min-h-11 w-full cursor-pointer text-left text-[15px] font-medium underline underline-offset-4"
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <div
        key={trip.screen}
        ref={screen}
        tabIndex={-1}
        className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-background outline-none sm:mx-auto sm:max-w-[430px] lg:mx-0 lg:h-[min(844px,calc(100dvh-3rem))] lg:w-[390px] lg:flex-none lg:rounded-[2.5rem] lg:shadow-2xl lg:ring-8 lg:ring-foreground"
      >
        <Current trip={trip} />
      </div>
    </div>
  )
}
