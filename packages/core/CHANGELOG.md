# Changelog

## [0.2.0](https://github.com/xrmstrxng/tdah-helper/compare/core-v0.1.0...core-v0.2.0) (2026-12-11)


### ⚠ BREAKING CHANGES

* **repo:** packages are now published under @recto/*, and the app's URL scheme, slug and placeholder bundle identifiers changed to recto.

### Features

* **api:** add notes and collections tables and create system collections on sign-up ([89f1ce1](https://github.com/xrmstrxng/tdah-helper/commit/89f1ce101f2ce28b2a292df1ebc2da94866a967e))
* **api:** purge items that stayed in Trash for more than 30 days ([60bddf9](https://github.com/xrmstrxng/tdah-helper/commit/60bddf9237c20901d7950ccff6184e1cfc2168f1))
* **api:** sync user preferences and notification settings, one row per user and per type ([b6782e0](https://github.com/xrmstrxng/tdah-helper/commit/b6782e028fbbf5d5c1447beaa95edafbcbad843d))
* **core:** a picked mention completes the name without the @ ([54f4e54](https://github.com/xrmstrxng/tdah-helper/commit/54f4e54dd5f1ac7aaed595e01086adfb96742ca9))
* **core:** add rules for collection trees, shortcuts, mentions, search and auto-archive ([02b686c](https://github.com/xrmstrxng/tdah-helper/commit/02b686cfa0d182a3a7eaa4ed31f005d9d66fdfaa))
* **core:** build a Markdown export of notes and collections ([86733b2](https://github.com/xrmstrxng/tdah-helper/commit/86733b26b09a0e786a98b725110b1ea755d1c3fc))
* **core:** compute repeating occurrences, with the 31st falling on the month's last day ([014e433](https://github.com/xrmstrxng/tdah-helper/commit/014e4337efb8b8fd9e388bee5038b4357d929a54))
* **core:** escalate priority as a date approaches and limit highlights to one now and three more ([3863916](https://github.com/xrmstrxng/tdah-helper/commit/38639168ed83c8dbedc485c7a309a3d43437453c))
* **core:** inbox orders recent, upcoming and priority ([5377408](https://github.com/xrmstrxng/tdah-helper/commit/537740852ee82803e43b2a330c11fb3d08abf07f))
* **core:** lay out a month as weeks for the calendar ([1cf3531](https://github.com/xrmstrxng/tdah-helper/commit/1cf3531f11ad42a0e69ef569a3472b7f8e35e7ec))
* **core:** pick and plan the notes that come back each day ([a0574af](https://github.com/xrmstrxng/tdah-helper/commit/a0574aff8d8a9858aeec44c4b7376af63a2450d4))
* **core:** plan local reminders in a rolling window under the iOS limit of 64 ([f9c0c0f](https://github.com/xrmstrxng/tdah-helper/commit/f9c0c0f9369f18fef1148cd9c22536d0ac05e099))
* **core:** rating filter and order, and @ autocomplete helpers ([e2b487a](https://github.com/xrmstrxng/tdah-helper/commit/e2b487afeaba1c4425e99694bc96cfca362f9d54))
* **core:** rating filter takes the star counts picked ([2284f38](https://github.com/xrmstrxng/tdah-helper/commit/2284f388697edf8fa55f80e5b2d4b95aa952a6f7))
* **core:** search filters by collection, tag, day and status ([86f5084](https://github.com/xrmstrxng/tdah-helper/commit/86f50841c8ff5b5d07200a7a3adb591e597dc672))
* **core:** search filters combine where with or and take many picks ([5c21918](https://github.com/xrmstrxng/tdah-helper/commit/5c21918f24bbc3df234b4557757e0a3591769e81))
* **core:** search scope by profile model ([5e7faaf](https://github.com/xrmstrxng/tdah-helper/commit/5e7faaf00dde8e1d5ec350dd55fbc413a21a95fd))
* **core:** snooze an occurrence to the same time tomorrow ([9f742e0](https://github.com/xrmstrxng/tdah-helper/commit/9f742e04c42c3316c2b4ece723c1e0a64ae38f2d))
* **core:** typed dates read a day with its month name, in both languages ([51aa8c8](https://github.com/xrmstrxng/tdah-helper/commit/51aa8c81ccd8d5235c0e04e6daac4df0c02fe851))
* **mobile:** a day picked without a time offers one, typed as "15h" or "9:30" ([81a2af4](https://github.com/xrmstrxng/tdah-helper/commit/81a2af4d8175c376686c02c137b710537ea5898f))
* **mobile:** add date chips that read dates typed in the note, like sexta 15h or friday 3pm ([afd866f](https://github.com/xrmstrxng/tdah-helper/commit/afd866f6ca26b8dfbcaeb6831792c176bd632eeb))
* **mobile:** add offline search and the This week, About people, Lists and Links views ([d4662f5](https://github.com/xrmstrxng/tdah-helper/commit/d4662f5e7ae837a6ed3cbc8f7482a44fd5d64df2))
* **mobile:** add people with sections, optional detail questions and tags ([d0f58ac](https://github.com/xrmstrxng/tdah-helper/commit/d0f58ac17e804991aafbecde5d5967cbfad00107))
* **mobile:** add the mood of the day on Home, one tap to pick and again to clear, synced ([5039ee4](https://github.com/xrmstrxng/tdah-helper/commit/5039ee45843b2c426075e3a1f5b3a0325bf6b956))
* **mobile:** add the Today view with overdue items and a countdown to the next commitment ([e249b64](https://github.com/xrmstrxng/tdah-helper/commit/e249b640debe46142cecd822c1a05596348ee471))
* **mobile:** add travel time, a time to leave and reminders before each commitment ([d91b708](https://github.com/xrmstrxng/tdah-helper/commit/d91b708f998f6fb3de6d69bab71c6ae0eeef77e1))
* **mobile:** archive Inbox notes untouched for 30 days and add an optional 5-note review ([204da3c](https://github.com/xrmstrxng/tdah-helper/commit/204da3c8acb37fe87dcd5e30cfbc27c5abe3c9a9))
* **mobile:** comfort collections and the hard day mode ([a56ba9e](https://github.com/xrmstrxng/tdah-helper/commit/a56ba9e8eade1263a9eb3f036686ede4aff2b6fd))
* **mobile:** continue bullet and numbered lists as you type, and show list items with their marker ([1c9aa01](https://github.com/xrmstrxng/tdah-helper/commit/1c9aa0110afa0ee67de45a638ae64769ce3e9e95))
* **mobile:** days and status filters take several picks, order button folds and names its pick ([1f06363](https://github.com/xrmstrxng/tdah-helper/commit/1f06363926304b47ae1fb27b0599c6947057ca7b))
* **mobile:** drop the list buttons; typing - or 1. starts a list ([80372a5](https://github.com/xrmstrxng/tdah-helper/commit/80372a5481fe70c6d997d46ff29e59fd1bd46414))
* **mobile:** import Markdown from a zip ([677b81d](https://github.com/xrmstrxng/tdah-helper/commit/677b81d4d547b7cf481ce0a7a41583ca1768c8bb))
* **mobile:** keep a yearly event for each person's birthday, updated when the date changes ([7298806](https://github.com/xrmstrxng/tdah-helper/commit/7298806b895e5f80c5dabbd3fc27b31ead8c44d5))
* **mobile:** manage nested collections, with idea statuses, checklists and art types ([783c29f](https://github.com/xrmstrxng/tdah-helper/commit/783c29f2e546411d46dc55f4b1919f81f482d0e2))
* **mobile:** mark a note Important with one tap and give collections a default priority ([ad20710](https://github.com/xrmstrxng/tdah-helper/commit/ad2071025cb8f22cd0d71d4fb345a4991e439084))
* **mobile:** mark each occurrence done, snoozed for a day or skipped without touching the others ([f1abad1](https://github.com/xrmstrxng/tdah-helper/commit/f1abad17b442f402f01a0e6527283c0c023c93d6))
* **mobile:** postpone an item to a chosen date and time ([0c4fc26](https://github.com/xrmstrxng/tdah-helper/commit/0c4fc269800de9feb69e42f987e8ff63f2370f64))
* **mobile:** save the date apart from the note's words, so 'viajar amanhã 10h' becomes 'Viajar' ([e5652bd](https://github.com/xrmstrxng/tdah-helper/commit/e5652bda9dac0b6f70e1992e6a2ec5435d2cec68))
* **mobile:** set notifications per type and quiet hours that let Important things through ([54e1b34](https://github.com/xrmstrxng/tdah-helper/commit/54e1b3476e8cdae52ef16ac7745a10481e122cf2))
* **mobile:** turn capture into a sheet with About, Spaces and four ways to bring a note back ([0df2b7f](https://github.com/xrmstrxng/tdah-helper/commit/0df2b7f6e2857827c6fae0f2913573ab52595835))
* **mobile:** turn Today into Echoes, grouped by today, scheduled and later, with Done and Later ([3ce9ad7](https://github.com/xrmstrxng/tdah-helper/commit/3ce9ad7564407ba7fd91a503a34db594ee0d26cf))


### Bug Fixes

* **core:** an all-day item is late from the next day only, typed time applies as it is read ([3048f9d](https://github.com/xrmstrxng/tdah-helper/commit/3048f9dd691ca62f4601b4900e97fba050ef6abe))
* **mobile:** snoozed items move day, calm Done, Geist everywhere ([9d384f7](https://github.com/xrmstrxng/tdah-helper/commit/9d384f7b05de7a94afca283ebf538ae9c8b23707))


### Documentation

* **repo:** add agent guides, READMEs in English and Portuguese and community files ([1fb89cf](https://github.com/xrmstrxng/tdah-helper/commit/1fb89cf49459a70fd64fd99bcb2c433e55a51b1b))


### Refactoring

* **repo:** rename the product to rec.to and the packages to [@recto](https://github.com/recto) ([2c96cb8](https://github.com/xrmstrxng/tdah-helper/commit/2c96cb8e3c8933e4c9de7de004f2843d86e986c2))
