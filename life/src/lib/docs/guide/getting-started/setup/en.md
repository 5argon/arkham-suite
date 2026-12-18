---
title: 'Database & Players'
order: 1
---

# Initializing a new database

When the browser doesn't have any `.ahlifedb` loaded yet, you can create a new database using the button shown on the home page. Unlike a typical program, I decided not to add **File > New Database**, as it is a rare operation aside from first use and potentially dangerous. Instead, **File > Manage Database** contains a danger button to delete the database used in the browser, and from there you can create a new database once again.

As mentioned before, while you can then add campaigns and decks to the in-browser database as you wish and it is even retained after you accidentally close the site and come back, you are supposed to save it as an `.ahlifedb` file on your device each time you finish recording your new plays.

You will be greeted with a questionnaire asking **what you care about** in this game. Your answers become the initial [Compile Settings](/guides/compile-settings), which you can later change in detail. This is important, as the profile's task is not only to look back at the past but also to encourage filling in the blanks with your next plays.

![A new database asks a few questions. The answers set up one Compile Settings, which every player compiles with into their own .ahlifepro](./diagrams/questions-to-settings.svg)

Take my profile for example. I don't care about clearing Easy and Expert difficulty, and I also don't play standalones enough. It'd be really annoying if my profile showed holes in those areas begging me to play what I don't want to play. Someone out there might not care about Chapter 1 content at all, or only care about it when using Chapter 1 investigators, or any other weird combination. I would like you to be able to customize how much missing stuff appears in your profile as you see fit.

# Registering players

The database can keep track of many **players** at once.

Each time you import decks, you'll need to specify which player played those decks. Each player gets a profile. Profile compilation is per player, and it collects the decks belonging to that player to add up the numbers.

Since you can't really do much with a database that has no players, you will be taken to **Players & Play Groups** automatically after you create a new database.

Here is a rundown of the features:

- Each player gets a display name and an icon (using the graphic of any player card) for easier identification.
- Each player gets a randomized "player code" (it looks like `XXX-YYY-ZZZ`). You can change it to another code of the same shape (without O, 0, I or 1) that no other player, guest or play group in the database has. It is not shown on the profile's pages. It is only useful when pairing players across different databases. Both sides could have edited the display name or **Player Icon**, but if the player code remains the same, the import pairs the player properly.
- You can star players so they appear more prominently across the site. Often, unstarred players require one more click to show all players before they are visible. I play with my cousin roughly once or twice a year at a family gathering. This cousin can be a registered player but not starred, so I still see the 4 players of my usual play group more readily.
- When you record a campaign, you can also add guests on the fly. All guests added so far are gathered on the **Players & Play Groups** page. The difference is that guests are hidden from most of the UI and they get no profile compilation. You can promote a guest to a real player at any time. Removing a player who played in a campaign or standalone demotes them to a guest, and those records then show them as a guest. They also get removed from every play group and sub-profile they were in, and their detached decks are deleted or moved to **No Player** (see [Removing a player](/guides/decks/no-player#removing-a-player)).

![Players and guests both live in the database. Each player compiles to an .ahlifepro and starred players show first. Guests get no profile. Make them a player turns a guest into a player, and Remove makes a player a guest](./diagrams/players-and-guests.svg)

# Creating play groups

You can create an unlimited number of play groups, each made of a subset of all the players you are managing. One player can be a member of multiple play groups. You get 2 benefits:

- For any feature that asks you for a set of players (mainly, any time a new campaign is archived), you save many clicks by adding all players from a play group instead.
- A profile can be compiled for any play group as well! Sure, I made this site and it might sound like shilling, but I still want to say this is really cool. The immediate curiosity once you see your own, possibly lacking play profile is: what if everyone in the group is counted together? Would some cards or some investigators remain unused?

Play groups can be created and deleted repeatedly with no consequence for previously recorded data, unlike players. They are only used for the convenience of selecting a group of players, and as a bigger unit of profile compilation. (A campaign can never be tied to a play group. It only remembers players.) You can even create a play group just to compile a profile of a strange combination of players whose combined stats you are curious about, then delete the play group once you are satisfied.

## An example situation

I'm `A`, and my usual 4P play group consists of `A, B, C, D`, which requires driving to `C`'s place to meet up. However, `B` is my brother, so when someone in this `ABCD` group is busy, I play `A + B` at home with my brother from time to time. Once a year, I meet up with my cousin `E` and play the game there.

In this case, I have 5 players registered in my database: `A, B, C, D, E`. I then created 3 play groups: `AB`, `ABCD`, and `ABE`.

![Players A to E in three play groups: Home (A and B), The Usual Group (A, B, C and D) and New Year with Cousin (A, B and E). Each player and each group compiles to its own .ahlifepro](./diagrams/play-groups.svg)

Because I can view the profile page of just `E` at any time, I can always tell which campaigns aren't played yet in the eyes of my cousin, so I can bring the right campaign next New Year, even though I've technically cleared everything on Standard already across all the groups mentioned.

## A more complex situation (player code matching on exporting/importing)

Suddenly, `E` wanted to play the game seriously! He found `F` and `G` and formed their own frequent play group. `E` began using arkham.life on his own, got a new randomized player code, and registered players `E, F, G` in his database. `E` then wanted all the times he played with me once a year (`A, B, E`) to add up in his profile. What I can do is first edit the player code of `E` to match his, then filter all recorded campaigns that have `E` and export these campaigns in a package (it's called `.ahlifecam`) that he can import into his database. On import, my brother and I (`A, B`) automatically turn into guests there (as he only has `E, F, G` registered), and `E` is correctly mapped thanks to the matching player code.

![The campaign A, B and E played is exported from your database as an .ahlifecam and imported into E's database. There E matches by player code, and A and B come in as guests, in the campaign and in the database's guests](./diagrams/campaigns-to-another-database.svg)

# You are now ready to begin

Now that you have players in the database, you can perform play data ingress however you like. For example:

- You never used any digital site or app, but you kept all your past campaign logs in your closet. In this case, you can go to the **Campaign Archive** and copy in all that data one by one. You won't really have the content of the decks used, but you have investigators tied to player names, and also bits of the story cards and weaknesses earned, and most importantly the ordered logs which tell the story. This tool will try its best to get you interesting widgets even though this is the only thing you have.
  - If you play like this by default, it is recommended to check out **Log-only Mode** in **Compile Settings**, and perhaps turn off the **Player Cards** section as you will only have **Investigators** statistics to see.
- You only used arkhamdb.com or arkham.build, but not ArkhamCards. You threw away all your past campaign logs too. But you upgraded your decks in arkhamdb.com or arkham.build as you played, so you know those are definitely what you played for real and would like them to "count" in your profile. In this case, head to the **Decks** page to add all those decks as **detached decks** (not belonging to any campaign, but counting towards your profile).
- You used everything from arkhamdb.com, arkham.build, and ArkhamCards. You don't keep physical logs around but ArkhamCards can remember all that. But you are not ready to take the time to manually go through all the campaigns in ArkhamCards yet. In this case, you can still head to the **Decks** page to add decks as **detached decks** for now. Later when you want to properly record campaigns, if you import a deck and it turns out to be one of your detached decks already, you'll be offered an option to move that deck over into the campaign.
- You used everything and are willing to properly record each campaign with decks inside right now. You can go straight to the **Campaign Archive** page then. This way you won't have any detached decks because all the decks that "count" towards your profile are already within the archived campaigns.

There's a help page for each module I mentioned. In this **Getting Started** section, since just importing all the decks you actually played as **detached decks** is likely the fastest way of seeing something in your profile (instant gratification), you can follow the instructions in [Importing Decks from arkham.build](/guides/getting-started/arkham-build).

Whichever way you choose, remember to save the `.ahlifedb` to your machine after the data input!
