# Compiled profile format versions

`COMPILED_PROFILE_VERSION` in `compiled-profile.ts` is bumped on every breaking change to the `.ahlifepro` shape.

- 1: the first format.
- 2: a subject's and member's `uid` became `playerCode`, `memberUids` became `memberCodes`.
- 3: `datesStripped: true` became `dateDetail`, `'month'`, `'year'` or `'none'`; with month or year a date field holds the start of its month or year.
- 4: a deck's `fate` became the trauma and fate recorded on it, `{ physical?, mental?, end? }` with `end` one of `'killed'`, `'insane'`, `'devoured'`, present only when recorded and shown.
