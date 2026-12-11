# Changelog

## [0.2.0](https://github.com/xrmstrxng/tdah-helper/compare/contracts-v0.1.0...contracts-v0.2.0) (2026-12-11)


### ⚠ BREAKING CHANGES

* **repo:** packages are now published under @recto/*, and the app's URL scheme, slug and placeholder bundle identifiers changed to recto.

### Features

* **api,mobile:** the account can be deleted for good from Profile ([eba87bc](https://github.com/xrmstrxng/tdah-helper/commit/eba87bc4491627a92f4c04a574713ae09a3d236f))
* **api:** accept device changes on POST /v1/sync/upload ([bcbaed9](https://github.com/xrmstrxng/tdah-helper/commit/bcbaed99051e6381e3a032696da2a57a64acc4dc))
* **api:** add attachments with presigned uploads ([f0f30be](https://github.com/xrmstrxng/tdah-helper/commit/f0f30be013bd96ab4f35abe55125ae560a3c3f12))
* **api:** add email and password sign-up and sign-in with Better Auth ([4bc8efc](https://github.com/xrmstrxng/tdah-helper/commit/4bc8efcc6874953a1f7ce922e50d78a6f25222bd))
* **api:** add events, occurrences and reminders, synced to devices ([854548c](https://github.com/xrmstrxng/tdah-helper/commit/854548ce6ee7f5b62eefae915dfdf64550ae8f48))
* **api:** add notes and collections tables and create system collections on sign-up ([89f1ce1](https://github.com/xrmstrxng/tdah-helper/commit/89f1ce101f2ce28b2a292df1ebc2da94866a967e))
* **api:** add refresh and sign-out ([39e78f4](https://github.com/xrmstrxng/tdah-helper/commit/39e78f442f59a002f39bb4c15e52873ea8f8d2ae))
* **api:** enforce collection, link and tag rules and sync tags, links and field suggestions ([1b2aabc](https://github.com/xrmstrxng/tdah-helper/commit/1b2aabc275700e515a6090ab06ead3c930b59ee5))
* **api:** sign download URLs for uploaded attachments ([22b77df](https://github.com/xrmstrxng/tdah-helper/commit/22b77df35750619e06a5f0bed068b090ac7825ad))
* **api:** sync user preferences and notification settings, one row per user and per type ([b6782e0](https://github.com/xrmstrxng/tdah-helper/commit/b6782e028fbbf5d5c1447beaa95edafbcbad843d))
* **api:** transcribe voice recordings with a self-hosted Whisper ([0d80ae3](https://github.com/xrmstrxng/tdah-helper/commit/0d80ae3678909e7b3a342d9484170f85f31ff8b6))
* **contracts:** add error catalog, AppError and Problem Details schema ([08aa008](https://github.com/xrmstrxng/tdah-helper/commit/08aa008c7d3c19983043073cf71ba05371885e02))
* **contracts:** favorite flag on notes ([1e01d5e](https://github.com/xrmstrxng/tdah-helper/commit/1e01d5eb2d1b79a919937921a5500b8691a89680))
* **contracts:** note rating, 1 to 5 stars or none ([6d6a41c](https://github.com/xrmstrxng/tdah-helper/commit/6d6a41c056ddd3106484e269c4411d4095c10982))
* **core:** add rules for collection trees, shortcuts, mentions, search and auto-archive ([02b686c](https://github.com/xrmstrxng/tdah-helper/commit/02b686cfa0d182a3a7eaa4ed31f005d9d66fdfaa))
* **core:** pick and plan the notes that come back each day ([a0574af](https://github.com/xrmstrxng/tdah-helper/commit/a0574aff8d8a9858aeec44c4b7376af63a2450d4))
* **mobile:** add Spaces with people, pets and places as profiles, and a cleaner profile page ([827652c](https://github.com/xrmstrxng/tdah-helper/commit/827652cc163a2620458698f30db9d6228046b4e6))
* **mobile:** add the mood of the day on Home, one tap to pick and again to clear, synced ([5039ee4](https://github.com/xrmstrxng/tdah-helper/commit/5039ee45843b2c426075e3a1f5b3a0325bf6b956))
* **mobile:** comfort collections and the hard day mode ([a56ba9e](https://github.com/xrmstrxng/tdah-helper/commit/a56ba9e8eade1263a9eb3f036686ede4aff2b6fd))
* **mobile:** manage nested collections, with idea statuses, checklists and art types ([783c29f](https://github.com/xrmstrxng/tdah-helper/commit/783c29f2e546411d46dc55f4b1919f81f482d0e2))
* **mobile:** offer small, default and large text, with more room ([c2db22f](https://github.com/xrmstrxng/tdah-helper/commit/c2db22f1b79ff5b1845cd13cbd30baddd1606b62))
* **mobile:** require a name on sign-up ([0540a07](https://github.com/xrmstrxng/tdah-helper/commit/0540a07067be1e37689682ae597892bd9c283cc0))
* **mobile:** turn capture into a sheet with About, Spaces and four ways to bring a note back ([0df2b7f](https://github.com/xrmstrxng/tdah-helper/commit/0df2b7f6e2857827c6fae0f2913573ab52595835))
* **ui:** add a high contrast palette at 7:1 ([82b8235](https://github.com/xrmstrxng/tdah-helper/commit/82b823564965e509954945a41ef9f65df7b39834))


### Refactoring

* **repo:** rename the product to rec.to and the packages to [@recto](https://github.com/recto) ([2c96cb8](https://github.com/xrmstrxng/tdah-helper/commit/2c96cb8e3c8933e4c9de7de004f2843d86e986c2))
