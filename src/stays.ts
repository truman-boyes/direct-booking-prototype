import { isOpen, quote, type Stay } from './pricing'

export interface Review {
  who: string
  text: string
}

interface Listed extends Stay {
  /** Made-up booking history. 1 is the most booked. */
  popularity: number
  /** Used when the stay isn't one of the two most booked that are open. */
  fact: string
  summary: string
  reviews: Review[]
}

export interface Suggestion extends Listed {
  reason: string
  total: number
}

const USUAL_MARCH_WEEKEND = [
  { start: '2027-03-05', end: '2027-03-08' },
  { start: '2027-03-12', end: '2027-03-15' },
  { start: '2027-03-19', end: '2027-03-22' },
].map((stay) => quote(stay).total).sort((a, b) => a - b)[1]

const lessThanUsual = (stay: Stay) =>
  `$${USUAL_MARCH_WEEKEND - quote(stay).total} less than a usual March weekend.`

const LISTED: Listed[] = [
  {
    start: '2027-03-12', end: '2027-03-15', popularity: 1,
    fact: 'One of the most booked stays here.',
    summary: 'March guests mention quiet trails and nights by the fire pit.',
    reviews: [
      { who: 'Marcus, March 2026', text: 'We had the trails almost to ourselves. Cold mornings, but the stove fixed that fast.' },
      { who: 'Elena, March 2025', text: 'Fire pit every single night. Bring an extra layer and you’ll stay out there for hours.' },
    ],
  },
  {
    start: '2027-03-19', end: '2027-03-22', popularity: 2,
    fact: 'One of the most booked stays here.',
    summary: 'Guests mention the first warm afternoons on the deck.',
    reviews: [
      { who: 'Joy, March 2026', text: 'It hit 60 on Saturday and we ate lunch out on the deck. Felt like the year finally turned.' },
      { who: 'Sam, March 2024', text: 'Warm enough for the deck in the afternoon, cool enough for a fire after dinner.' },
    ],
  },
  {
    start: '2027-02-12', end: '2027-02-15', popularity: 3,
    fact: 'Presidents’ Day weekend.',
    summary: 'February guests mention snow in the trees and long breakfasts.',
    reviews: [
      { who: 'Tess, February 2026', text: 'Woke up to snow on every branch. Nobody left the kitchen until noon.' },
      { who: 'Andre, February 2025', text: 'The big window and a slow breakfast. That was the whole trip, and it was perfect.' },
    ],
  },
  {
    start: '2027-03-05', end: '2027-03-08', popularity: 4,
    fact: lessThanUsual({ start: '2027-03-05', end: '2027-03-08' }),
    summary: 'Early March guests mention having the woods to themselves.',
    reviews: [
      { who: 'Robin, March 2025', text: 'Didn’t see another person on the trail all weekend.' },
      { who: 'Luis, March 2024', text: 'So quiet. We heard owls both nights.' },
    ],
  },
  {
    start: '2027-02-26', end: '2027-03-01', popularity: 5,
    fact: lessThanUsual({ start: '2027-02-26', end: '2027-03-01' }),
    summary: 'Late February guests mention the wood stove and board games.',
    reviews: [
      { who: 'Kim, February 2026', text: 'Stove going, board games out, phones in a drawer.' },
      { who: 'Dev, February 2024', text: 'The stove heats the whole place. We played cards until midnight.' },
    ],
  },
  {
    start: '2027-01-22', end: '2027-01-25', popularity: 6,
    fact: 'Lowest 3-night total. January is the quiet season.',
    summary: 'January guests mention deep snow and staying in.',
    reviews: [
      { who: 'Nora, January 2026', text: 'Snow up to the steps. We cooked, read and barely went outside.' },
      { who: 'Pete, January 2025', text: 'If you want to do nothing somewhere pretty, go in January.' },
    ],
  },
]

/** Newest first. */
export const ALL_REVIEWS = LISTED.flatMap((stay) => stay.reviews).sort(
  (a, b) => Date.parse(`1 ${b.who.split(', ')[1]}`) - Date.parse(`1 ${a.who.split(', ')[1]}`),
)

/** Every suggested stay that's still open, highest total first. */
export function suggestedStays(taken?: Stay | null): Suggestion[] {
  const open = LISTED.filter((stay) => isOpen(stay, taken)).sort((a, b) => a.popularity - b.popularity)
  const reasons = ['Most booked stay still open in the next 3 months.', 'Next most booked stay that’s still open.']
  return open
    .map((stay, i) => ({ ...stay, reason: reasons[i] ?? stay.fact, total: quote(stay).total }))
    .sort((a, b) => b.total - a.total)
}

export const mostBooked = (stays: Suggestion[]) =>
  stays.reduce((best, stay) => (stay.popularity < best.popularity ? stay : best))

/** The cards on the listing: most booked first, then highest total to lowest. */
export function cardStays(all: Suggestion[]): Suggestion[] {
  const byPopularity = [...all].sort((a, b) => a.popularity - b.popularity)
  const [first, second] = byPopularity
  const cheaper = all.filter((stay) => stay !== first && stay !== second && stay.start.startsWith('2027-03'))
  const lowest = all[all.length - 1]
  const shown = all.filter(
    (stay) => stay === second || stay === lowest || cheaper.includes(stay),
  )
  return [first, ...shown.filter((stay) => stay !== first)]
}
