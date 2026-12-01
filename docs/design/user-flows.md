# User flows

## Signing in

The app opens on Home when a session is stored, even offline. Without one it opens on Sign in. Signing in, signing up or signing out swaps the available screens; there is no separate "logged out" home.

```mermaid
flowchart TD
  Open([Open app]) --> Stored{Session stored?}
  Stored -->|yes| Home[Home]
  Stored -->|no| SignIn[Sign in]
  SignIn <-->|"Create an account / I already have an account"| SignUp[Sign up: name, email, password]
  SignIn -->|success| Home
  SignUp -->|success| Home
  Home -.->|"access token expired: refresh once"| Refresh{Session still valid?}
  Refresh -->|yes| Home
  Refresh -->|no: SESSION_EXPIRED| SignIn
  Home -->|"Browse, Sign out"| SignIn
```

The account, sign-out and every preference live in the Profile tab.

## Home

On a phone, every tab sits under the same header ([ADR 0039](../adr/0039-home-header-with-search-and-todays-recaps.md)): the logo symbol at the left, the motto "Record now, recap later" in the middle (its "rec" in wine) and a magnifier at the right that opens the search pane over the tab (typing shows the matching notes; closing it brings the tab back). Each tab's title comes right under the header. Home is the calm stream: the mood of the day, centered; one card, "Remember this?" (today's resurfaced notes, only when a collection brings notes back); the dump bar (one tap to capture); and "Next recaps": the countdown to the next commitment, then what slipped and what is due today, with Done and Postpone. Under them, when they have something to show: "Important, no date", "Fav recap", "Dates coming up" and "Did you know" (notes and collections rule 48). **Recaps** is the inbox of every note ([ADR 0040](../adr/0040-recaps-is-the-inbox-of-every-note.md)): under its title, the search box and two buttons: "Filters" opens a sheet with people, places, the user's collections, tags, days and status (notes and collections rule 43; the picks on are listed under the buttons, each removable), and "Order" unfolds Recent, Upcoming and Priority (rule 44); then the notes. A row slides left to show "Move to" and "Delete" (notes and collections rule 49). A note that is overdue or due today carries a flag at the right; tapping it opens a sheet with Done, Postpone and Change date (scheduling rule 29). Under the mood faces, small grey links: "See the month" opens the calendar of moods and notes and, with hard day mode on, "Hard day?" opens the comfort cards. The tabs below are Home, Recaps, the record button, Spaces and Profile, so capture is one tap from every tab. Under each note, Recaps shows when it is for ("For") or when it was written ("Written"). On wide web the tabs become a sidebar and a right rail lists what comes back today; since 2026-12-01 the two frame every screen (a note, a space, the capture sheet included), which lives in a column of readable width between them, like a social app's timeline, instead of spreading across the window.

```mermaid
flowchart TD
  Open([Open app]) --> Home{Home}
  Home -->|dump bar or record button| Capture[Capture sheet<br/>keyboard up]
  Home -->|magnifier| Search[Search bar]
  Home -->|due item| Note[Note]
  Home -->|Recaps tab| Recaps[Recaps: every note, search, filters, order]
  Recaps -->|note| Note
  Home -->|Spaces tab| Spaces[Spaces]
```

The capture sheet is the text and, under it, one row of icons (maintainer, 2026-11-26): microphone (voice capture, transcribed on the server), camera, clip, clock (the recap: today, tomorrow, another date or "later"), person (About and Spaces) and flag (priority). Each opens its options on a tap and turns navy when set; a date read from the text opens the clock by itself. Also "@" suggestions of people while typing (rule 46), "About" (a person, pet or place), Spaces chips and "Recap" (scheduling rule 25). Spaces lists People, Places and the top-level collections, then "More" (Random stuff, all collections, Trash, automatic views). Profile holds the account and the collapsible Appearance, Behavior, Notifications and Your data (Markdown export and import) sections. A note shows its images under the text, with "Take photo" and "Add image" right there; a locked collection asks for Face ID before opening.

## Create note

```mermaid
flowchart TD
  Start([Create note]) --> Type[Type; draft autosaves 300 ms after typing stops]
  Type -->|app goes to background| Saved[Draft saved immediately]
  Saved -->|reopen| Type
  Type --> Chips{Dates typed?}
  Chips -->|"friday 3pm"| Prefill[Date chips pre-filled, undoable]
  Chips -->|no| Done
  Prefill --> Done[Done]
  Done --> Local[(Saved to local SQLite)]
  Local --> Where{Collection chosen?}
  Where -->|no| Inbox[Inbox: Random stuff]
  Where -->|yes| Coll[That collection]
  Inbox --> Suggest[One-tap suggestions:<br/>Link to Ana? Create event Friday 3pm?]
  Coll --> Suggest
  Suggest -->|ignored| Vanish[Suggestions vanish]
  Local -.->|when online| Upload[Upload queue]
```

## Browse

```mermaid
flowchart TD
  Browse[Browse] --> Pinned[Pinned collections first]
  Browse --> Today[Today: commitments, bills, upcoming birthdays]
  Browse --> Collections[Collections and sub-collections]
  Browse --> People[People, filtered by tags]
  Browse --> Views[Automatic views: This week, With date,<br/>About people, Lists, Links]
  People --> Person[Person page: filled fields, sections,<br/>notes that mention them]
```

## Notification

```mermaid
flowchart TD
  Fire([Local notification fires]) --> Choice{User}
  Choice -->|Done / Paid| MarkDone[This occurrence marked done<br/>series untouched]
  Choice -->|Snooze 1 day| Snooze[snoozed_until = +1 day]
  Choice -->|Tap| OpenNote[Opens the note directly]
  Choice -->|Ignore| Nag{Nag until done?}
  Nag -->|yes| Repeat[Repeats after the interval]
  Nag -->|no| End([Nothing else])
```
