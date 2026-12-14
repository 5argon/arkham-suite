# deck-extract

MLA does not publish decklists. Each match video opens with a "Deck Showcase": the commentator scrolls through both players' decks in arkham.build's deck view (Scans mode). These scripts read the decks back from those frames.

Needs Python 3, `yt-dlp`, `ffmpeg`, `tesseract` and `jq` on the PATH, and the season's results and pool already in `data/` (the results say which video is which match and who played which investigator).

## Run

`W` is any scratch folder outside the repo.

```sh
cd mla/tools/deck-extract
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt

# video metadata (storyboards, durations), named <playlist index>-<video id>
yt-dlp --skip-download --write-info-json -o "$W/yt/%(playlist_index)02d-%(id)s.%(ext)s" <playlist url>

# pool index, video -> match table, list of reference codes
.venv/bin/python prepare.py 1 $W

# reference images: arkham.build shows these same scans
cat $W/ref/codes.txt | xargs -P 8 -I{} curl -sL -o $W/ref/{}.avif https://assets.arkham.build/optimized/{}.avif
for c in $(cat $W/ref/codes.txt); do ffmpeg -v error -y -i $W/ref/$c.avif $W/ref/$c.png; done

# where each video's showcase is
.venv/bin/python windows.py $W/yt $W/sb $W/windows.json

# read every video (three at a time), then collect
./run_all.sh $W
.venv/bin/python make_decks.py $W/ext $W/matches.json $W/windows.json ../../data/season-1-db.json ../../../starter/src/lib/data/cards.json ../../data/season-1-decks.json reviews/season-1/*.json
```

Each video leaves `$W/ext/<video>.report.txt`: both decks, every card with how many frames showed it, and what failed a check.

## How it reads

- **Finding the showcase** (`windows.py`, `storyboard.py`): YouTube's storyboard previews (320×180, one per 10 s) where most of the panel is arkham.build's slate background.
- **Frames** (`extract.py`): only those stretches are downloaded at 1080p, one frame a second, keeping frames that are still and new.
- **Tiles** (`tiles.py`): card shapes on the slate background. Cards joined by the mouse pointer are split, side by side at the grid pitch, one above the other at the emptiest row.
- **Cards** (`match.py`): arkham.build squashes every scan to a 63:88 card, bottom-aligned in its tile, so the references are resized the same way. A half-size pass shortlists, a full-size pass decides, and title, text box and level pips weigh in. When two references are close (levels of one card), only the pixels where those two differ decide.
- **Counts**: the `N ×` badge (digit templates in `digits/`), checked against the stack (each extra copy shows about 16 px of another card above).
- **Rows cut off at the bottom**: the top of each card is matched, trying 1 to 3 stacked copies.
- **Category totals**: `Asset 12`, `Skill 7` read with tesseract.
- **Which deck** (`assemble.py`): a signature card or a card only one investigator may take decides a frame. arkham.build's investigator view starts that deck. A frame of cards both could take goes to the deck whose frames show the same cards at the same places.
- **Checks** (`assemble.py`): 30 cards (signatures, weaknesses and Permanent cards not counted), the category totals on screen, XP under the taboo (Myriad once, Exceptional double), the investigator's deckbuilding options.
- **Checks** also know two cards that change deck size in the season 1 pool: Ancestral Knowledge and Versatile (+5 each). Versatile also allows one level 0 card of any class.
- **Collecting** (`make_decks.py`): adds the signature cards and the rules' fixed basic weakness when the showcase did not show them, and applies the corrections in `reviews/`. A deck that failed a check is `status: "review"` with its `problems`.

## What needs a person

A deck that fails a check. `review_sheet.py <ext dir> <video> <out.md>` writes one page per video: the automatic decks with their problems, and every kept frame (its PNG path, the headers and cards read there, which deck it went to). Look at the frames, then confirm a corrected deck with `check_deck.py <investigator> <xp> '<slots json>'` (size, XP, totals by type to compare with the headers; `--find "<name>"` lists the pool's codes for a name). Write the correction to `reviews/season-<n>/*.json` as `[{video, investigator, slots, changes, unresolved}]` (slots without weaknesses) and run `make_decks.py` again with it. The deck then carries `corrected`, and `unresolved` keeps it at `status: "review"`.

Season 1: 50 of the 64 decks passed on their own. The other 14 (and one that passed but spent 8 XP less than its limit) were corrected from the frames, and the corrections are in `reviews/season-1/`. Causes: a card under the pointer or never stopped on, a row only half on screen, a level misread (Blood Curse, Emergency Cache, Wither, Ward of Protection, Shrivelling), cards of two same-class decks mixed up. One stays `review`: Jim Culver in Kartoffelkult's second finals video, whose skills were never shown and were copied from the first.

## Not read

- **Customizable cards' upgrades.** arkham.build shows each customizable card's sheet (Grizzled, Friends in Low Places, Power Word, Alchemical Distillation, Custom Modifications), but the checked boxes are not read, so the XP spent on them is missing and those decks look under their XP limit. ArkhamDB keeps them in the deck's `meta` (`cus_<code>`).
- **Taboo text.** arkham.build shows a card the taboo mutated with its "Mutated." text, which matches neither printed reference exactly, so mutated cards score lower. Checking the level by eye settled the ones that went wrong.
