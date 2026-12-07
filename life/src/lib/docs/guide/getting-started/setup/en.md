---
title: 'Database, Players & Play Groups'
order: 1
---

<script>
	import { FaIconType } from '@5argon/arkham-life-ui';
	import DocButton from '$lib/docs/_components/DocButton.svelte';
</script>

## Create your database

Everything you record goes in one database in this browser. Press **Create new database** on the
home page. Type your name and pick a player card as your icon, then press **Create database**. You
are the first player in it. If you had a player code in another database, type it in **Your player
code**. Otherwise you get a new one.

<DocButton href="/new" label="Create a database" icon={FaIconType.RightSingle} />

The browser can delete it without warning. Save it to a `.ahlifedb` file with **Save Database** in
the **File** menu, like work in any desktop program. [Database](/guides/concepts/database) explains
why.

## Add the people you play with

Open **Players & Play Groups** and press **Add player** for each person you record decks for, such
as family at your table. Each player gets a profile of their own, and a player code. When they keep
their own database too, type in their code from it.

<DocButton href="/players" label="Open Players & Play Groups" icon={FaIconType.RightSingle} />

## Make play groups

When some of them often play together, press **Create play group** and pick the members. A play
group gets one profile for everyone in it. A player can be in many groups, like a 2-player group and
a 3-player group with one more friend.

You can skip this step if you play alone. See
[You, Players & Play Groups](/guides/concepts/players) for more.
