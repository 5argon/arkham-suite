---
title: 'Exporting File Types'
order: 2
---

## The three file types

arkham.life can produce three kinds of its own specific files: `.ahlifedb`, `.ahlifepro`, and `.ahlifecam`.

Additionally, you are able to export the decks you have imported so far back into their `.json` form. This format follows the standards used by arkhamdb.com, arkham.build, and ArkhamCards. You can choose to export a `.zip` with one `.json` for each deck, or a single `.json` with every deck in it, like the one from arkham.build's **Data export**.

![Overview of file formats available for export](./diagrams/three-file-types.svg)

- **`.ahlifedb`**: Basically everything (players, decks, campaigns, **Compile Settings**, photos, ...) that's fully editable. You can recompile anyone's profile from it. **Save** and **Load** it on the **Manage Database** page. With 4~5 years of play, the size of all campaigns and all decks ever played reaches about 0.5 MB. It gets large if you use the **Photos** feature though, as the photos are also heavily compressed and saved in the file.
- **`.ahlifepro`**: A precomputed, render-ready snapshot of a single player's or play group's profile. The site provides a viewer to view this file, both for your own and for an `.ahlifepro` file received from others. It's important to know that this file is read-only, and cannot easily be turned back into the data inside the `.ahlifedb` that made it.
- **`.ahlifecam`**: When you archive your past completed campaigns, you fill out a form for each one by one. After that data gets into the database, you can export it as one unit as an `.ahlifecam`. This is only used when you want to copy some archived campaigns over into another database. It is possible to have multiple campaigns bundled within one `.ahlifecam`.

![One-way direction when compiling a profile](./diagrams/compile-one-way.svg)

## Internally all JSON

Each of the three files is a JSON text file compressed with gzip. If you rename the extension to `.json.gz`, you will be able to decompress it and see the text.

Currently, there's no guarantee that this format won't change, so there's no documentation for them.
