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

Sign-out lives at the bottom of Browse until a settings screen exists.

## Home

Home shows only **Create note** and **Browse**: two medium buttons of the same size, centered on the screen with calm space around them (not filling it). Optionally (off by default) a summary of at most 3 items sits above them, smaller than the buttons, and disappears when nothing is due today.

```mermaid
flowchart TD
  Open([Open app]) --> Home{Home}
  Home -->|Create note| Capture[Capture screen<br/>keyboard up]
  Home -->|Browse| Browse[Browse]
  Home -.->|summary item, optional| Note[Note]
```

Create note opens the capture screen. Browse lists Random stuff (the Inbox) and Trash for now, with the account and sign-out at the bottom.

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
  Browse --> Search[Fuzzy search, offline]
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
