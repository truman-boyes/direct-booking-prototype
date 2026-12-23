# Direct booking prototype

A phone-first prototype of the step from a home's page to checkout. Prices, dates and people are made up.

    npm install
    npm run dev

- `src/pricing.ts` is the only place prices come from. `npm test` checks that they add up.
- `src/stays.ts` picks the suggested stays and says why each one is there.
- `src/trip.ts` keeps the screen, dates and guests in the page address, so a shared link opens the same trip. A saved home reopens on your next visit.
- `src/screens` has one file per step, and `src/parts` has the pieces they share.

The prototype menu is for reviewers and isn't part of the design.
