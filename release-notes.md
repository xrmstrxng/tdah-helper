:robot: I have created a release *beep* *boop*
---


<details><summary>recto: 0.2.0</summary>

## [0.2.0](https://github.com/xrmstrxng/tdah-helper/compare/recto-v0.1.0...recto-v0.2.0) (2026-12-11)


###   BREAKING CHANGES

* **repo:** packages are now published under @recto/*, and the app's URL scheme, slug and placeholder bundle identifiers changed to recto.

### Features

* **api,mobile:** the account can be deleted for good from Profile ([eba87bc](https://github.com/xrmstrxng/tdah-helper/commit/eba87bc4491627a92f4c04a574713ae09a3d236f))
* **api:** accept device changes on POST /v1/sync/upload ([bcbaed9](https://github.com/xrmstrxng/tdah-helper/commit/bcbaed99051e6381e3a032696da2a57a64acc4dc))
* **api:** add attachments with presigned uploads ([f0f30be](https://github.com/xrmstrxng/tdah-helper/commit/f0f30be013bd96ab4f35abe55125ae560a3c3f12))
* **api:** add Drizzle with migrations on boot and the users table ([476c640](https://github.com/xrmstrxng/tdah-helper/commit/476c640f7bf0a238f789dab5df6e348ed59b54be))
* **api:** add email and password sign-up and sign-in with Better Auth ([4bc8efc](https://github.com/xrmstrxng/tdah-helper/commit/4bc8efcc6874953a1f7ce922e50d78a6f25222bd))
* **api:** add events, occurrences and reminders, synced to devices ([854548c](https://github.com/xrmstrxng/tdah-helper/commit/854548ce6ee7f5b62eefae915dfdf64550ae8f48))
* **api:** add NestJS skeleton with health checks, Problem Details and OpenAPI docs ([205cdcd](https://github.com/xrmstrxng/tdah-helper/commit/205cdcd26ad2bdd0dcca6ab7a0051cf1851d48ee))
* **api:** add notes and collections tables and create system collections on sign-up ([89f1ce1](https://github.com/xrmstrxng/tdah-helper/commit/89f1ce101f2ce28b2a292df1ebc2da94866a967e))
* **api:** add ownership helpers for repositories ([cf1611c](https://github.com/xrmstrxng/tdah-helper/commit/cf1611ceff39a0220c98773efeb0983360b6d80e))
* **api:** add refresh and sign-out ([39e78f4](https://github.com/xrmstrxng/tdah-helper/commit/39e78f442f59a002f39bb4c15e52873ea8f8d2ae))
* **api:** enforce collection, link and tag rules and sync tags, links and field suggestions ([1b2aabc](https://github.com/xrmstrxng/tdah-helper/commit/1b2aabc275700e515a6090ab06ead3c930b59ee5))
* **api:** favorite column on notes ([eb439aa](https://github.com/xrmstrxng/tdah-helper/commit/eb439aafcad14ade0b1ab33ef9a5138f9f462798))
* **api:** protect every route by default and add GET /v1/me ([7250f3f](https://github.com/xrmstrxng/tdah-helper/commit/7250f3f37a746c9248799fd855fbda33675dc12a))
* **api:** purge items that stayed in Trash for more than 30 days ([60bddf9](https://github.com/xrmstrxng/tdah-helper/commit/60bddf9237c20901d7950ccff6184e1cfc2168f1))
* **api:** rate limit sign-up, sign-in, refresh and sign-out ([8dd3279](https://github.com/xrmstrxng/tdah-helper/commit/8dd3279e60372ee58a1a08bbb7aac09a9a1b5301))
* **api:** rating column on notes ([53a662f](https://github.com/xrmstrxng/tdah-helper/commit/53a662f96150527ef530222926a5270730a990bd))
* **api:** run PowerSync and issue sync tokens ([4620be2](https://github.com/xrmstrxng/tdah-helper/commit/4620be2131a9d49acb2a70d258b3d46563bad4cf))
* **api:** sign download URLs for uploaded attachments ([22b77df](https://github.com/xrmstrxng/tdah-helper/commit/22b77df35750619e06a5f0bed068b090ac7825ad))
* **api:** sync user preferences and notification settings, one row per user and per type ([b6782e0](https://github.com/xrmstrxng/tdah-helper/commit/b6782e028fbbf5d5c1447beaa95edafbcbad843d))
* **api:** transcribe voice recordings with a self-hosted Whisper ([0d80ae3](https://github.com/xrmstrxng/tdah-helper/commit/0d80ae3678909e7b3a342d9484170f85f31ff8b6))
* **contracts:** add error catalog, AppError and Problem Details schema ([08aa008](https://github.com/xrmstrxng/tdah-helper/commit/08aa008c7d3c19983043073cf71ba05371885e02))
* **contracts:** favorite flag on notes ([1e01d5e](https://github.com/xrmstrxng/tdah-helper/commit/1e01d5eb2d1b79a919937921a5500b8691a89680))
* **contracts:** note rating, 1 to 5 stars or none ([6d6a41c](https://github.com/xrmstrxng/tdah-helper/commit/6d6a41c056ddd3106484e269c4411d4095c10982))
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
* **mobile:** a done dated note shows a green check on recaps ([c193294](https://github.com/xrmstrxng/tdah-helper/commit/c193294937cf1b5b8ec88dc775fa1a153e444f76))
* **mobile:** a full swipe sends the row to trash, delete grows to fill the drag ([3e926e6](https://github.com/xrmstrxng/tdah-helper/commit/3e926e6ec41e44c7fb1a44ff015f8a9844189c74))
* **mobile:** add an optional Home summary of what matters today ([fb2508e](https://github.com/xrmstrxng/tdah-helper/commit/fb2508e16f6c9bf47cc55cdb1e631265fbd978ae))
* **mobile:** add date chips that read dates typed in the note, like sexta 15h or friday 3pm ([afd866f](https://github.com/xrmstrxng/tdah-helper/commit/afd866f6ca26b8dfbcaeb6831792c176bd632eeb))
* **mobile:** add Expo app with the home screen, i18n and light and dark themes ([7cd5732](https://github.com/xrmstrxng/tdah-helper/commit/7cd57322cd8c2e8ca7128baf29c8ac467b3f7df7))
* **mobile:** add offline search and the This week, About people, Lists and Links views ([d4662f5](https://github.com/xrmstrxng/tdah-helper/commit/d4662f5e7ae837a6ed3cbc8f7482a44fd5d64df2))
* **mobile:** add people with sections, optional detail questions and tags ([d0f58ac](https://github.com/xrmstrxng/tdah-helper/commit/d0f58ac17e804991aafbecde5d5967cbfad00107))
* **mobile:** add Preferences for appearance, text size, lists, language, Home summary and archiving ([9ad0875](https://github.com/xrmstrxng/tdah-helper/commit/9ad08755475e422232f0cf4aff0885c3b74640e2))
* **mobile:** add sign-up and sign-in screens with protected routes ([972a6a6](https://github.com/xrmstrxng/tdah-helper/commit/972a6a68e2fb6a1e6ca5ab0d1c29241541a1c35c))
* **mobile:** add Spaces with people, pets and places as profiles, and a cleaner profile page ([827652c](https://github.com/xrmstrxng/tdah-helper/commit/827652cc163a2620458698f30db9d6228046b4e6))
* **mobile:** add tabs for Home, Echoes, Spaces and Search around a record button ([4f19ac0](https://github.com/xrmstrxng/tdah-helper/commit/4f19ac025c681ea0098c793181da04c464dcc600))
* **mobile:** add the local database and sync it with PowerSync ([378846d](https://github.com/xrmstrxng/tdah-helper/commit/378846d98a1862aae62c07da5e89afe4aa242651))
* **mobile:** add the mood of the day on Home, one tap to pick and again to clear, synced ([5039ee4](https://github.com/xrmstrxng/tdah-helper/commit/5039ee45843b2c426075e3a1f5b3a0325bf6b956))
* **mobile:** add the rec.to logo, app icon, splash screen and favicon ([c0a93ab](https://github.com/xrmstrxng/tdah-helper/commit/c0a93ab8fc1a621dc1ac7824d8dfc148957035f2))
* **mobile:** add the Today view with overdue items and a countdown to the next commitment ([e249b64](https://github.com/xrmstrxng/tdah-helper/commit/e249b640debe46142cecd822c1a05596348ee471))
* **mobile:** add travel time, a time to leave and reminders before each commitment ([d91b708](https://github.com/xrmstrxng/tdah-helper/commit/d91b708f998f6fb3de6d69bab71c6ae0eeef77e1))
* **mobile:** apply #, @ and [[ ]] shortcuts on save and offer one-tap suggestions ([a9254bd](https://github.com/xrmstrxng/tdah-helper/commit/a9254bddcc1562c370144c169d5eb88bdc108539))
* **mobile:** archive Inbox notes untouched for 30 days and add an optional 5-note review ([204da3c](https://github.com/xrmstrxng/tdah-helper/commit/204da3c8acb37fe87dcd5e30cfbc27c5abe3c9a9))
* **mobile:** attach images to notes and upload them when online ([dfe1463](https://github.com/xrmstrxng/tdah-helper/commit/dfe1463f4060ce93ab793f6738f775a122abac7a))
* **mobile:** blur the tab bar and add haptics ([c0ee796](https://github.com/xrmstrxng/tdah-helper/commit/c0ee796028e549f460333cb95b5fe2d98ec5788c))
* **mobile:** brand header with search above every tab ([fe83520](https://github.com/xrmstrxng/tdah-helper/commit/fe835200e21c9590034ed1523eb7284286e2494d))
* **mobile:** bring notes back with Remember this ([b5882a7](https://github.com/xrmstrxng/tdah-helper/commit/b5882a753528985f63ef1117baf4e1eab0298f4c))
* **mobile:** call the Today view Recaps instead of Echoes ([ab09950](https://github.com/xrmstrxng/tdah-helper/commit/ab0995096416ff83d26a0406462dc07439769c1e))
* **mobile:** calmer home without the greeting, mood faces centered, one card ([1590d6d](https://github.com/xrmstrxng/tdah-helper/commit/1590d6d91a5d5bf84d3637294fa025f33b45ec0f))
* **mobile:** capture a note with an autosaved draft ([dca6fbd](https://github.com/xrmstrxng/tdah-helper/commit/dca6fbdcbce43c53374c11e566ee3241076f69f0))
* **mobile:** capture links as plain text, without a Text or Link switch ([0e0116a](https://github.com/xrmstrxng/tdah-helper/commit/0e0116a189aab0e36f10b4c32150385a31052687))
* **mobile:** capture sheet as a composer with one row of icons ([a66d497](https://github.com/xrmstrxng/tdah-helper/commit/a66d49772bb8a0ff721dba03452806458dfe930f))
* **mobile:** center the home buttons and confirm the password on sign-up ([ad957ec](https://github.com/xrmstrxng/tdah-helper/commit/ad957ec3ef91be4f9a34bf3fdefd1c86d71a9294))
* **mobile:** color the mood faces from green to wine ([6cc2e90](https://github.com/xrmstrxng/tdah-helper/commit/6cc2e90b6164ba3c23c7263ed58c84192c75698c))
* **mobile:** comfort collections and the hard day mode ([a56ba9e](https://github.com/xrmstrxng/tdah-helper/commit/a56ba9e8eade1263a9eb3f036686ede4aff2b6fd))
* **mobile:** continue bullet and numbered lists as you type, and show list items with their marker ([1c9aa01](https://github.com/xrmstrxng/tdah-helper/commit/1c9aa0110afa0ee67de45a638ae64769ce3e9e95))
* **mobile:** days and status filters take several picks, order button folds and names its pick ([1f06363](https://github.com/xrmstrxng/tdah-helper/commit/1f06363926304b47ae1fb27b0599c6947057ca7b))
* **mobile:** drop the list buttons; typing - or 1. starts a list ([80372a5](https://github.com/xrmstrxng/tdah-helper/commit/80372a5481fe70c6d997d46ff29e59fd1bd46414))
* **mobile:** due flag on home notes with done, postpone and change date ([ca63944](https://github.com/xrmstrxng/tdah-helper/commit/ca6394454af4a51a7a0300809d04b0860f0b0eea))
* **mobile:** export everything as Markdown from Profile ([f38cfd7](https://github.com/xrmstrxng/tdah-helper/commit/f38cfd71153823d7c9f01cda77e597ad9daf84dd))
* **mobile:** fade rows and sections in and out ([754b2b2](https://github.com/xrmstrxng/tdah-helper/commit/754b2b21e2c14b2be78fbd43fff55441e6650431))
* **mobile:** filter sheet shows the three busiest people and places, the rest behind +N ([994c5cb](https://github.com/xrmstrxng/tdah-helper/commit/994c5cbcef4cc96c544fb44d5d9a6ec223293f7a))
* **mobile:** filters sheet with people, places, collections, tags, days and status ([581b8b2](https://github.com/xrmstrxng/tdah-helper/commit/581b8b2df8538a39564f6c20ce6c597fd29512cb))
* **mobile:** fold Profile settings and add a search icon ([8529943](https://github.com/xrmstrxng/tdah-helper/commit/85299438301f981e89b8b6913be1f1b6e8d3fc22))
* **mobile:** follow reduce motion from the preference or the system ([588d06c](https://github.com/xrmstrxng/tdah-helper/commit/588d06cd40038d9361be8ca2fe32e9908e8a90ce))
* **mobile:** heart on notes and four home blocks under today's recaps ([5998a24](https://github.com/xrmstrxng/tdah-helper/commit/5998a244c5f13590c59cff0fc35e02d480467082))
* **mobile:** highlight one now item and up to three more in Echoes, by effective priority ([88c9686](https://github.com/xrmstrxng/tdah-helper/commit/88c9686d4da02b01d8da270d4a5e45c45803b953))
* **mobile:** holding a recaps row opens done, postpone and change date for a dated note ([41d7493](https://github.com/xrmstrxng/tdah-helper/commit/41d749338a0627397f1b4f1336f256e7a2a0d7f7))
* **mobile:** home header with search, today's recaps on home, all on recaps ([2b160e4](https://github.com/xrmstrxng/tdah-helper/commit/2b160e4924f413f937b856fa080deb06270c3414))
* **mobile:** home is the agenda, recaps the stream with search ([19cf07f](https://github.com/xrmstrxng/tdah-helper/commit/19cf07f21d56ce046265820f9fc380a4accafa95))
* **mobile:** home's recap group is labelled next recaps ([15c810d](https://github.com/xrmstrxng/tdah-helper/commit/15c810d6001f1767b5754ec86ac920f81eb262e3))
* **mobile:** import Markdown from a zip ([677b81d](https://github.com/xrmstrxng/tdah-helper/commit/677b81d4d547b7cf481ce0a7a41583ca1768c8bb))
* **mobile:** inbox controls folded into people, places, advanced filters and order ([fe3bd1a](https://github.com/xrmstrxng/tdah-helper/commit/fe3bd1a1dcdd9ecef07af206a31ca3f681ac4bd5))
* **mobile:** keep a yearly event for each person's birthday, updated when the date changes ([7298806](https://github.com/xrmstrxng/tdah-helper/commit/7298806b895e5f80c5dabbd3fc27b31ead8c44d5))
* **mobile:** keep the image buttons under the note text ([cfd727b](https://github.com/xrmstrxng/tdah-helper/commit/cfd727b4912338fe32fdd3a2ca28c9fdba2d569d))
* **mobile:** keep the session in secure storage and refresh access tokens ([f35b4c8](https://github.com/xrmstrxng/tdah-helper/commit/f35b4c8794f10ee3258ebd7cfde2cd3cc26df2c0))
* **mobile:** label Home's dates as 'Para' for the appointment and 'Escrita' for when it was written ([02b1037](https://github.com/xrmstrxng/tdah-helper/commit/02b10373ecc6ecbab57d5230d59b1a79876a3490))
* **mobile:** list the Inbox and Trash and show when changes wait to sync ([8c1a5ab](https://github.com/xrmstrxng/tdah-helper/commit/8c1a5ab4baa4b3a76e0e5b9f855f31a3ad685744))
* **mobile:** lock collections behind Face ID or the passcode ([7441e16](https://github.com/xrmstrxng/tdah-helper/commit/7441e160d291420c27c142a5b483032c4761a6d3))
* **mobile:** manage nested collections, with idea statuses, checklists and art types ([783c29f](https://github.com/xrmstrxng/tdah-helper/commit/783c29f2e546411d46dc55f4b1919f81f482d0e2))
* **mobile:** mark a note Important with one tap and give collections a default priority ([ad20710](https://github.com/xrmstrxng/tdah-helper/commit/ad2071025cb8f22cd0d71d4fb345a4991e439084))
* **mobile:** mark each occurrence done, snoozed for a day or skipped without touching the others ([f1abad1](https://github.com/xrmstrxng/tdah-helper/commit/f1abad17b442f402f01a0e6527283c0c023c93d6))
* **mobile:** micro-interactions, all off under reduce motion ([e554706](https://github.com/xrmstrxng/tdah-helper/commit/e554706628e399d3357ff5565a4598a9baf4b5cf))
* **mobile:** move search onto Recaps and turn the Search tab into Profile ([fcefb51](https://github.com/xrmstrxng/tdah-helper/commit/fcefb519c42105fd45efbd48615dba37adc9d16b))
* **mobile:** offer 'I did it' only on what is due, and show upcoming recaps without actions ([c6eb6df](https://github.com/xrmstrxng/tdah-helper/commit/c6eb6dfa2df4d7b4dd5fa55f97c80388355a4de1))
* **mobile:** offer small, default and large text, with more room ([c2db22f](https://github.com/xrmstrxng/tdah-helper/commit/c2db22f1b79ff5b1845cd13cbd30baddd1606b62))
* **mobile:** on wide web every screen sits in the middle column ([861e9c0](https://github.com/xrmstrxng/tdah-helper/commit/861e9c06c62b6542aac38cd93d28b8d6b9e7a794))
* **mobile:** open a note to edit it, put it in several collections and link it to other notes ([1daeb5f](https://github.com/xrmstrxng/tdah-helper/commit/1daeb5fd1b3e020b4e49dc5966663e1521eb1017))
* **mobile:** pets leave the spaces list ([25109f1](https://github.com/xrmstrxng/tdah-helper/commit/25109f15eeeda85a683d37c7016ac4b83efa3ce5))
* **mobile:** picked people read as navy underlined mentions in the capture text ([69506df](https://github.com/xrmstrxng/tdah-helper/commit/69506df34feb1e5eee1860369bc78076ab36ae15))
* **mobile:** postpone an item to a chosen date and time ([0c4fc26](https://github.com/xrmstrxng/tdah-helper/commit/0c4fc269800de9feb69e42f987e8ff63f2370f64))
* **mobile:** pulse the record dot once after a save ([1efd557](https://github.com/xrmstrxng/tdah-helper/commit/1efd557060b3457ac3e02b5e9435270023b81889))
* **mobile:** rate a note with five stars, @ suggests people while typing ([0d18edc](https://github.com/xrmstrxng/tdah-helper/commit/0d18edc17563c17134630cbfd00defb27e8e4666))
* **mobile:** rating filter as star counts to pick, any number of them ([e85e671](https://github.com/xrmstrxng/tdah-helper/commit/e85e6714b3d1e2161dbe2a6232a7090bbb57e907))
* **mobile:** rebuild Home as a stream with a greeting, a dump bar, today's echoes and recent notes ([c9b41a4](https://github.com/xrmstrxng/tdah-helper/commit/c9b41a443dc754809a139722da89a765fe2c0f97))
* **mobile:** recaps is the inbox of every note, priority picked at capture ([b4520b8](https://github.com/xrmstrxng/tdah-helper/commit/b4520b8a208720aa9961ba0a147e19350e5a957a))
* **mobile:** record a voice note on capture ([61d629c](https://github.com/xrmstrxng/tdah-helper/commit/61d629c44a2fc456ced3eb7c3916ed97b718e249))
* **mobile:** repeat a commitment daily, weekly, monthly, yearly or on a custom rule ([46b1501](https://github.com/xrmstrxng/tdah-helper/commit/46b1501d70d737f8b8f94986c9693372bd05372f))
* **mobile:** require a name on sign-up ([0540a07](https://github.com/xrmstrxng/tdah-helper/commit/0540a07067be1e37689682ae597892bd9c283cc0))
* **mobile:** save the date apart from the note's words, so 'viajar amanhã 10h' becomes 'Viajar' ([e5652bd](https://github.com/xrmstrxng/tdah-helper/commit/e5652bda9dac0b6f70e1992e6a2ec5435d2cec68))
* **mobile:** say recap everywhere a note comes back ([2292e3b](https://github.com/xrmstrxng/tdah-helper/commit/2292e3bb4a73cc817d5d76dd62ed7a95ce1108c5))
* **mobile:** schedule local reminders with Done and Snooze actions that work offline ([23d8ef2](https://github.com/xrmstrxng/tdah-helper/commit/23d8ef29609f2e737efe9d2af6369dcdb62bd3b2))
* **mobile:** search with filters on the recaps tab ([9dec9e5](https://github.com/xrmstrxng/tdah-helper/commit/9dec9e51a62998105b6a01f53cf57620c4dfdca3))
* **mobile:** set notifications per type and quiet hours that let Important things through ([54e1b34](https://github.com/xrmstrxng/tdah-helper/commit/54e1b3476e8cdae52ef16ac7745a10481e122cf2))
* **mobile:** show dates as 'terça " 24 de nov " 09:00' with wine dots ([ef1e8e5](https://github.com/xrmstrxng/tdah-helper/commit/ef1e8e54aca42e8da392369a5be0eb09e1d14625))
* **mobile:** show images on notes and keep them offline ([e695504](https://github.com/xrmstrxng/tdah-helper/commit/e6955042ef2f669f393597dcea0d076c15570560))
* **mobile:** show moods and notes on a monthly calendar ([1f8f5e8](https://github.com/xrmstrxng/tdah-helper/commit/1f8f5e8b0a05da400f0d7f85a5f5d755b7a2a4f8))
* **mobile:** swipe a recaps row left to move it or send it to trash ([9d32985](https://github.com/xrmstrxng/tdah-helper/commit/9d329850633086ac5e3e870bae84740d0d78ff8a))
* **mobile:** take a photo for a note ([dfa6b4f](https://github.com/xrmstrxng/tdah-helper/commit/dfa6b4f5035398466312235b2b9b35c1b4901e1f))
* **mobile:** the inbox is Aleatoriedades and the first choice in move to ([ea31ff5](https://github.com/xrmstrxng/tdah-helper/commit/ea31ff52f568b3b92ae936501312ccf1eec8e947))
* **mobile:** tuck a note's settings behind one button and show all three priorities ([0ee1258](https://github.com/xrmstrxng/tdah-helper/commit/0ee12582ff0ec620a2734b1e772307f1dfa04efe))
* **mobile:** turn capture into a sheet with About, Spaces and four ways to bring a note back ([0df2b7f](https://github.com/xrmstrxng/tdah-helper/commit/0df2b7f6e2857827c6fae0f2913573ab52595835))
* **mobile:** turn Today into Echoes, grouped by today, scheduled and later, with Done and Later ([3ce9ad7](https://github.com/xrmstrxng/tdah-helper/commit/3ce9ad7564407ba7fd91a503a34db594ee0d26cf))
* **mobile:** use a sidebar and a today rail on wide screens ([70fbda9](https://github.com/xrmstrxng/tdah-helper/commit/70fbda99fc427c31f6ea1b1895afabda7b976a7d))
* **ui:** add a high contrast palette at 7:1 ([82b8235](https://github.com/xrmstrxng/tdah-helper/commit/82b823564965e509954945a41ef9f65df7b39834))
* **ui:** add rounded corners, a password field with show and hide, and centered button labels ([2890856](https://github.com/xrmstrxng/tdah-helper/commit/28908562a917729ec98ee88e3b7208ba904d832f))
* **ui:** add the readable font preference ([a47b3b1](https://github.com/xrmstrxng/tdah-helper/commit/a47b3b117ca0630a47d70b6cbb12716e0d85b108))
* **ui:** add theme tokens for all themes with a WCAG AA contrast test ([b08b3f7](https://github.com/xrmstrxng/tdah-helper/commit/b08b3f7a9601205a08ca279350af80889399b7bf))
* **ui:** chips fill from the inside, the logo dot can blink once ([262c887](https://github.com/xrmstrxng/tdah-helper/commit/262c887640ece43e108c37f0610a9c8ad7d809dc))
* **ui:** icon-only round button for toolbars ([16f258f](https://github.com/xrmstrxng/tdah-helper/commit/16f258f0f47ed653419ce1192fe239beccd59a7f))
* **ui:** keep the record button wine with a token of its own ([11b1814](https://github.com/xrmstrxng/tdah-helper/commit/11b18141ae434ffe54663fb87dedf4bb7742b376))
* **ui:** late text tone, the wine for what is overdue ([8cdf094](https://github.com/xrmstrxng/tdah-helper/commit/8cdf094b1178c1702115c1b842752ef47d500ff6))
* **ui:** let Button take a layout style ([1828680](https://github.com/xrmstrxng/tdah-helper/commit/182868015b8a6f9958ebd6d2a0a04bd7880dae1e))
* **ui:** logo dot in wine again, like the record button ([22a0509](https://github.com/xrmstrxng/tdah-helper/commit/22a050944330c0c7045c3104fb153607e624231e))
* **ui:** navy accent instead of wine, which read as a warning ([c09f44c](https://github.com/xrmstrxng/tdah-helper/commit/c09f44ce390db511948f44a96fab741671c62181))
* **ui:** replace the four themes with the rec.to theme in light and dark ([3dacc5d](https://github.com/xrmstrxng/tdah-helper/commit/3dacc5d5d0543b6d2ce9ff8a81d95707ac1f59e8))
* **ui:** set the wordmark in bold with the logo's straight r and a centered dot ([a10aaac](https://github.com/xrmstrxng/tdah-helper/commit/a10aaac468d8615ab192a9b993b553a774aea629))
* **ui:** small button size for quiet links ([a4a2928](https://github.com/xrmstrxng/tdah-helper/commit/a4a29285afa5785ded7cd3dbba83cfdaed9080b7))
* **ui:** space the wordmark dot evenly and stand the wordmark on the symbol's baseline ([4d136f8](https://github.com/xrmstrxng/tdah-helper/commit/4d136f848a945b9d9508d73679f6661b3b0e8967))
* **ui:** use one slightly lighter wine for the accent in light and dark, icons included ([a4eb449](https://github.com/xrmstrxng/tdah-helper/commit/a4eb4492903370460be899d3f29665faa5be1284))


### Bug Fixes

* **api:** reject a second row for the same note, link or tag pair instead of blocking sync ([1d57925](https://github.com/xrmstrxng/tdah-helper/commit/1d57925b771552ce9f253193ddf641279cb4af68))
* **api:** schedule background jobs on startup ([0ade9ac](https://github.com/xrmstrxng/tdah-helper/commit/0ade9ac21f1a9abe8eddc65b9e690be361892250))
* **api:** snoozed_until uploads become dates, so a postpone no longer breaks sync ([dc226fb](https://github.com/xrmstrxng/tdah-helper/commit/dc226fb95d45e2b8035609ef276861040a13d726))
* **api:** stop rate limiting session refresh and sign-out, which locked out shared IPs ([6d6cf50](https://github.com/xrmstrxng/tdah-helper/commit/6d6cf5021b0f97c008a7d8846dd7571ba179a01f))
* **core:** an all-day item is late from the next day only, typed time applies as it is read ([3048f9d](https://github.com/xrmstrxng/tdah-helper/commit/3048f9dd691ca62f4601b4900e97fba050ef6abe))
* **mobile:** auto-archive only after a sync from this session, not on stale data ([c2767d6](https://github.com/xrmstrxng/tdah-helper/commit/c2767d62059a857cfd341cd22178108277b27127))
* **mobile:** capture on the web no longer raises errors over its toolbar ([5a9c507](https://github.com/xrmstrxng/tdah-helper/commit/5a9c5070b281e70213d37bc8459ea0dad1e418d2))
* **mobile:** capture toolbar rides the keyboard, picture icon, keyboard opens by itself ([7f11de0](https://github.com/xrmstrxng/tdah-helper/commit/7f11de072f6dad4ec09332a5eb714666214d85cf))
* **mobile:** center the record button in its own column so the tab bar is symmetric ([ad5544a](https://github.com/xrmstrxng/tdah-helper/commit/ad5544a2bf78b1ce412ad6d9a472d97ceee00ad4))
* **mobile:** docked capture toolbar, no tab transition, no heart glyphs, calmer fact card ([3fcb480](https://github.com/xrmstrxng/tdah-helper/commit/3fcb4804e8235cc1a637d00f8f8809acb5a267bf))
* **mobile:** done and back sit at the top right of the filters sheet ([813472c](https://github.com/xrmstrxng/tdah-helper/commit/813472cb5dac4e7dcc0bb2871b0cfcb6aa6ebc47))
* **mobile:** empty the capture draft once the note is saved ([f413cc2](https://github.com/xrmstrxng/tdah-helper/commit/f413cc2714bf8e80b1b99adf693d4c1824ee4037))
* **mobile:** finish moving the image buttons out of the note settings ([074c247](https://github.com/xrmstrxng/tdah-helper/commit/074c2478cec4c829b80cacb6231145eaf971e3ad))
* **mobile:** gesture root view around the app, so swipeable rows work ([a2fec16](https://github.com/xrmstrxng/tdah-helper/commit/a2fec16bc225af99a294984d5ef4c14228ab4b20))
* **mobile:** go Home after capturing from a link, when there is no screen to go back to ([4042bc2](https://github.com/xrmstrxng/tdah-helper/commit/4042bc2fed700f9f4bd77cb2cc4b11ba78d86df6))
* **mobile:** holding a postponed note on recaps opens its sheet too ([dc9bd95](https://github.com/xrmstrxng/tdah-helper/commit/dc9bd957237a717c56668426f2f39c12c2f34ee3))
* **mobile:** home header shows the logo symbol without the wordmark ([cc47f2d](https://github.com/xrmstrxng/tdah-helper/commit/cc47f2d0d0845d4c402f294b3095defbad433680))
* **mobile:** home, recaps and search lists make room for the keyboard ([63134ac](https://github.com/xrmstrxng/tdah-helper/commit/63134ac2835b5f8d4cea39a48d182c0bca295f40))
* **mobile:** keep each tab in an equal column when the router passes its own style ([9146db2](https://github.com/xrmstrxng/tdah-helper/commit/9146db209e4ba95368defb1f83dedd38be27b13b))
* **mobile:** list snoozed items on their day, same weight for Done and Later ([69c3214](https://github.com/xrmstrxng/tdah-helper/commit/69c3214c7614144f218dbf7fb6caf5165a6d7666))
* **mobile:** make the app bundle for phones and run in Expo Go ([4627900](https://github.com/xrmstrxng/tdah-helper/commit/46279002dc7bb68f40b7c5f6a9dc33fe400be2d3))
* **mobile:** move to offers random stuff only as a last link, only for a note in a space ([7aaa3db](https://github.com/xrmstrxng/tdah-helper/commit/7aaa3db8b5402827b4151c6ab1a399d32f4e18e3))
* **mobile:** neutral strong card, room under labels and in the capture header ([dbeb766](https://github.com/xrmstrxng/tdah-helper/commit/dbeb766578612a881be3cf26c5e78dbe3eb95346))
* **mobile:** opaque tab bar without the blur ([f6b9cc7](https://github.com/xrmstrxng/tdah-helper/commit/f6b9cc7ec4e1e168d8a62417cd53936c8ab561fd))
* **mobile:** open capture as a modal sheet so its header is not covered on iOS ([5358156](https://github.com/xrmstrxng/tdah-helper/commit/5358156f6ee6677dfbc8d06d5bdbd5732210109d))
* **mobile:** outlined done button in the due sheet and on the note page ([8a2842c](https://github.com/xrmstrxng/tdah-helper/commit/8a2842c89498f58359c66e343a8acbc4d5ebfd49))
* **mobile:** postponing a one-off event is written to its occurrence row ([04dd3f6](https://github.com/xrmstrxng/tdah-helper/commit/04dd3f6a15755c03db277f02789bf3abd258d446))
* **mobile:** snoozed items move day, calm Done, Geist everywhere ([9d384f7](https://github.com/xrmstrxng/tdah-helper/commit/9d384f7b05de7a94afca283ebf538ae9c8b23707))
* **mobile:** stop flashing Offline for a moment every time the app reopens ([fbc158f](https://github.com/xrmstrxng/tdah-helper/commit/fbc158f168733ba7823818e682ede6d6d7b45857))
* **mobile:** swiped rows keep their background, slide without friction, shorter actions ([a0c5095](https://github.com/xrmstrxng/tdah-helper/commit/a0c509543826972a8ce8b4fcece4148192106260))
* **mobile:** the action sheet rises with the keyboard and scrolls ([29cb2d6](https://github.com/xrmstrxng/tdah-helper/commit/29cb2d6d24c3c987a4a297682f1e45e0558888ba))
* **mobile:** the capture field on the web no longer shows the browser's focus ring ([f50077f](https://github.com/xrmstrxng/tdah-helper/commit/f50077fe1c41a16fa41b2284786c81483e26f79b))
* **mobile:** the Inbox space lists its notes again ([6f52ee2](https://github.com/xrmstrxng/tdah-helper/commit/6f52ee2416bb809a1e11a96840319789f70f3c44))
* **mobile:** the lint on CI sees Expo's process.env types ([0529d9c](https://github.com/xrmstrxng/tdah-helper/commit/0529d9cee76d16e624b4ef9c2af960dbfaa45a47))
* **mobile:** the recaps inbox shows the day a postponed note comes back ([be56458](https://github.com/xrmstrxng/tdah-helper/commit/be5645825178479fa34cb396a268629e39846229))
* **mobile:** tighten the note page and give its settings room to breathe ([37ef865](https://github.com/xrmstrxng/tdah-helper/commit/37ef8654617e335cbde74caf29ba6967b9aa0144))
* **mobile:** voice recordings go up through the native uploader ([fafc1fd](https://github.com/xrmstrxng/tdah-helper/commit/fafc1fdfd0b8d28dff1b4ef9689bd611c5ffc5a7))
* **repo:** keep dependency rules effective once packages resolve ([5de78e6](https://github.com/xrmstrxng/tdah-helper/commit/5de78e6b02e373d5eab261a9c985c9a1b977942e))
* **ui:** use a deeper red instead of the pinkish one in dark mode ([5b606bb](https://github.com/xrmstrxng/tdah-helper/commit/5b606bbeb629eda62308b8eaca8ed5934c8c11dc))


### Documentation

* **api:** document the sync upload contract and regenerate openapi.json ([899c336](https://github.com/xrmstrxng/tdah-helper/commit/899c33653f23bd9c9bd9819ad7c5bd75bbc43933))
* **repo:** add agent guides, READMEs in English and Portuguese and community files ([1fb89cf](https://github.com/xrmstrxng/tdah-helper/commit/1fb89cf49459a70fd64fd99bcb2c433e55a51b1b))
* **repo:** add product, domain, architecture and design docs, ADRs and the delivery plan ([48b5b14](https://github.com/xrmstrxng/tdah-helper/commit/48b5b14ab3fff8f258541394b7246632044e7454))
* **repo:** approve Phase 0 and start Phase 1 ([1fbfe4c](https://github.com/xrmstrxng/tdah-helper/commit/1fbfe4cbfed3af7948778f142b09d881ab964068))
* **repo:** approve Phase 1 and start Phase 2 ([bd52102](https://github.com/xrmstrxng/tdah-helper/commit/bd5210208b9e530ffc6a0366de63719a5357d422))
* **repo:** audit docs and summarize Phase 6 ([0e922bf](https://github.com/xrmstrxng/tdah-helper/commit/0e922bf27e6bbacbb8c4c56a771f67685f2706a6))
* **repo:** audit docs and summarize Phase 7 ([c1ca932](https://github.com/xrmstrxng/tdah-helper/commit/c1ca9327d3e171f02700842fa3a93748655451f0))
* **repo:** audit docs and write the Phase 1 review summary ([ce81681](https://github.com/xrmstrxng/tdah-helper/commit/ce816816aef78228f09c0d32c0b754044b9a73ca))
* **repo:** audit docs and write the Phase 2 review summary ([1fc159c](https://github.com/xrmstrxng/tdah-helper/commit/1fc159cda675de34a8c8cbb56ed200666d573212))
* **repo:** document Phase 3 and write its review summary ([44b2f56](https://github.com/xrmstrxng/tdah-helper/commit/44b2f56df4cab62335ad6b93cd08376e834dedc8))
* **repo:** document Phase 4 and write its review summary ([a898907](https://github.com/xrmstrxng/tdah-helper/commit/a8989072b20cd089e79091914c8f67e93009be1b))
* **repo:** document Phase 4b and write its review summary ([331f768](https://github.com/xrmstrxng/tdah-helper/commit/331f768f6c88ee0c7913fc83895aa7baf586b0a8))
* **repo:** document Phase 5 and write its review summary ([953ba7e](https://github.com/xrmstrxng/tdah-helper/commit/953ba7e80c07d730d1e665c45f7fa5e83ee98d78))
* **repo:** explain a quick phone check with Expo Go ([f4e86b2](https://github.com/xrmstrxng/tdah-helper/commit/f4e86b2825fd164634c777138322ae39faf682bb))
* **repo:** finish the Phase 7 review summary ([7c75d94](https://github.com/xrmstrxng/tdah-helper/commit/7c75d940288fee268db29fff97eec45ef506d559))
* **repo:** plan Phase 4b for the rec.to rebrand and record its two decisions ([20e3e14](https://github.com/xrmstrxng/tdah-helper/commit/20e3e1438de3e04b6044091f47aa4b1b6161f558))
* **repo:** plan voice capture with server transcription for Phase 7 ([1a0e352](https://github.com/xrmstrxng/tdah-helper/commit/1a0e352eeb640cb32ede759137d67331fa42a0da))
* **repo:** record Phase 3 approval and keep the capture-from-anywhere idea for later ([982793d](https://github.com/xrmstrxng/tdah-helper/commit/982793dd4fb723e2ee024e7d47e22b879826702b))
* **repo:** record Phase 4b approval ([d70afdf](https://github.com/xrmstrxng/tdah-helper/commit/d70afdf8b0ec8a3393571a93471e28e46aaf321b))
* **repo:** record the docker compose check for Phase 0 ([50bb9f2](https://github.com/xrmstrxng/tdah-helper/commit/50bb9f25a0f8d89ff47aea61c39e7e32d605f725))
* **repo:** record the Phase 0 clean clone check ([0a23287](https://github.com/xrmstrxng/tdah-helper/commit/0a23287ea8fd0289d9f9338680214a4dd936f3f6))
* **repo:** record the Phase 5 approval ([9d43a52](https://github.com/xrmstrxng/tdah-helper/commit/9d43a527a0ec68dcc58f1666fddcf59ad9dfed5a))
* **repo:** run tests only when the maintainer asks ([d50dd1f](https://github.com/xrmstrxng/tdah-helper/commit/d50dd1fae0af37c11e5ae763d58f31617573b19e))
* **repo:** update docs and run the browser e2e test once per phase ([d61bdc2](https://github.com/xrmstrxng/tdah-helper/commit/d61bdc23b42406b1780c3e727f8d25c23c851789))


### Refactoring

* **repo:** rename the product to rec.to and the packages to [@recto](https://github.com/recto) ([2c96cb8](https://github.com/xrmstrxng/tdah-helper/commit/2c96cb8e3c8933e4c9de7de004f2843d86e986c2))
</details>

<details><summary>mobile: 0.2.0</summary>

## [0.2.0](https://github.com/xrmstrxng/tdah-helper/compare/mobile-v0.1.0...mobile-v0.2.0) (2026-12-11)


###   BREAKING CHANGES

* **repo:** packages are now published under @recto/*, and the app's URL scheme, slug and placeholder bundle identifiers changed to recto.

### Features

* **api,mobile:** the account can be deleted for good from Profile ([eba87bc](https://github.com/xrmstrxng/tdah-helper/commit/eba87bc4491627a92f4c04a574713ae09a3d236f))
* **api:** accept device changes on POST /v1/sync/upload ([bcbaed9](https://github.com/xrmstrxng/tdah-helper/commit/bcbaed99051e6381e3a032696da2a57a64acc4dc))
* **api:** add attachments with presigned uploads ([f0f30be](https://github.com/xrmstrxng/tdah-helper/commit/f0f30be013bd96ab4f35abe55125ae560a3c3f12))
* **api:** add events, occurrences and reminders, synced to devices ([854548c](https://github.com/xrmstrxng/tdah-helper/commit/854548ce6ee7f5b62eefae915dfdf64550ae8f48))
* **api:** sync user preferences and notification settings, one row per user and per type ([b6782e0](https://github.com/xrmstrxng/tdah-helper/commit/b6782e028fbbf5d5c1447beaa95edafbcbad843d))
* **core:** add rules for collection trees, shortcuts, mentions, search and auto-archive ([02b686c](https://github.com/xrmstrxng/tdah-helper/commit/02b686cfa0d182a3a7eaa4ed31f005d9d66fdfaa))
* **core:** build a Markdown export of notes and collections ([86733b2](https://github.com/xrmstrxng/tdah-helper/commit/86733b26b09a0e786a98b725110b1ea755d1c3fc))
* **core:** inbox orders recent, upcoming and priority ([5377408](https://github.com/xrmstrxng/tdah-helper/commit/537740852ee82803e43b2a330c11fb3d08abf07f))
* **core:** snooze an occurrence to the same time tomorrow ([9f742e0](https://github.com/xrmstrxng/tdah-helper/commit/9f742e04c42c3316c2b4ece723c1e0a64ae38f2d))
* **mobile:** a day picked without a time offers one, typed as "15h" or "9:30" ([81a2af4](https://github.com/xrmstrxng/tdah-helper/commit/81a2af4d8175c376686c02c137b710537ea5898f))
* **mobile:** a done dated note shows a green check on recaps ([c193294](https://github.com/xrmstrxng/tdah-helper/commit/c193294937cf1b5b8ec88dc775fa1a153e444f76))
* **mobile:** a full swipe sends the row to trash, delete grows to fill the drag ([3e926e6](https://github.com/xrmstrxng/tdah-helper/commit/3e926e6ec41e44c7fb1a44ff015f8a9844189c74))
* **mobile:** add an optional Home summary of what matters today ([fb2508e](https://github.com/xrmstrxng/tdah-helper/commit/fb2508e16f6c9bf47cc55cdb1e631265fbd978ae))
* **mobile:** add date chips that read dates typed in the note, like sexta 15h or friday 3pm ([afd866f](https://github.com/xrmstrxng/tdah-helper/commit/afd866f6ca26b8dfbcaeb6831792c176bd632eeb))
* **mobile:** add Expo app with the home screen, i18n and light and dark themes ([7cd5732](https://github.com/xrmstrxng/tdah-helper/commit/7cd57322cd8c2e8ca7128baf29c8ac467b3f7df7))
* **mobile:** add offline search and the This week, About people, Lists and Links views ([d4662f5](https://github.com/xrmstrxng/tdah-helper/commit/d4662f5e7ae837a6ed3cbc8f7482a44fd5d64df2))
* **mobile:** add people with sections, optional detail questions and tags ([d0f58ac](https://github.com/xrmstrxng/tdah-helper/commit/d0f58ac17e804991aafbecde5d5967cbfad00107))
* **mobile:** add Preferences for appearance, text size, lists, language, Home summary and archiving ([9ad0875](https://github.com/xrmstrxng/tdah-helper/commit/9ad08755475e422232f0cf4aff0885c3b74640e2))
* **mobile:** add sign-up and sign-in screens with protected routes ([972a6a6](https://github.com/xrmstrxng/tdah-helper/commit/972a6a68e2fb6a1e6ca5ab0d1c29241541a1c35c))
* **mobile:** add Spaces with people, pets and places as profiles, and a cleaner profile page ([827652c](https://github.com/xrmstrxng/tdah-helper/commit/827652cc163a2620458698f30db9d6228046b4e6))
* **mobile:** add tabs for Home, Echoes, Spaces and Search around a record button ([4f19ac0](https://github.com/xrmstrxng/tdah-helper/commit/4f19ac025c681ea0098c793181da04c464dcc600))
* **mobile:** add the local database and sync it with PowerSync ([378846d](https://github.com/xrmstrxng/tdah-helper/commit/378846d98a1862aae62c07da5e89afe4aa242651))
* **mobile:** add the mood of the day on Home, one tap to pick and again to clear, synced ([5039ee4](https://github.com/xrmstrxng/tdah-helper/commit/5039ee45843b2c426075e3a1f5b3a0325bf6b956))
* **mobile:** add the rec.to logo, app icon, splash screen and favicon ([c0a93ab](https://github.com/xrmstrxng/tdah-helper/commit/c0a93ab8fc1a621dc1ac7824d8dfc148957035f2))
* **mobile:** add the Today view with overdue items and a countdown to the next commitment ([e249b64](https://github.com/xrmstrxng/tdah-helper/commit/e249b640debe46142cecd822c1a05596348ee471))
* **mobile:** add travel time, a time to leave and reminders before each commitment ([d91b708](https://github.com/xrmstrxng/tdah-helper/commit/d91b708f998f6fb3de6d69bab71c6ae0eeef77e1))
* **mobile:** apply #, @ and [[ ]] shortcuts on save and offer one-tap suggestions ([a9254bd](https://github.com/xrmstrxng/tdah-helper/commit/a9254bddcc1562c370144c169d5eb88bdc108539))
* **mobile:** archive Inbox notes untouched for 30 days and add an optional 5-note review ([204da3c](https://github.com/xrmstrxng/tdah-helper/commit/204da3c8acb37fe87dcd5e30cfbc27c5abe3c9a9))
* **mobile:** attach images to notes and upload them when online ([dfe1463](https://github.com/xrmstrxng/tdah-helper/commit/dfe1463f4060ce93ab793f6738f775a122abac7a))
* **mobile:** blur the tab bar and add haptics ([c0ee796](https://github.com/xrmstrxng/tdah-helper/commit/c0ee796028e549f460333cb95b5fe2d98ec5788c))
* **mobile:** brand header with search above every tab ([fe83520](https://github.com/xrmstrxng/tdah-helper/commit/fe835200e21c9590034ed1523eb7284286e2494d))
* **mobile:** bring notes back with Remember this ([b5882a7](https://github.com/xrmstrxng/tdah-helper/commit/b5882a753528985f63ef1117baf4e1eab0298f4c))
* **mobile:** call the Today view Recaps instead of Echoes ([ab09950](https://github.com/xrmstrxng/tdah-helper/commit/ab0995096416ff83d26a0406462dc07439769c1e))
* **mobile:** calmer home without the greeting, mood faces centered, one card ([1590d6d](https://github.com/xrmstrxng/tdah-helper/commit/1590d6d91a5d5bf84d3637294fa025f33b45ec0f))
* **mobile:** capture a note with an autosaved draft ([dca6fbd](https://github.com/xrmstrxng/tdah-helper/commit/dca6fbdcbce43c53374c11e566ee3241076f69f0))
* **mobile:** capture links as plain text, without a Text or Link switch ([0e0116a](https://github.com/xrmstrxng/tdah-helper/commit/0e0116a189aab0e36f10b4c32150385a31052687))
* **mobile:** capture sheet as a composer with one row of icons ([a66d497](https://github.com/xrmstrxng/tdah-helper/commit/a66d49772bb8a0ff721dba03452806458dfe930f))
* **mobile:** center the home buttons and confirm the password on sign-up ([ad957ec](https://github.com/xrmstrxng/tdah-helper/commit/ad957ec3ef91be4f9a34bf3fdefd1c86d71a9294))
* **mobile:** color the mood faces from green to wine ([6cc2e90](https://github.com/xrmstrxng/tdah-helper/commit/6cc2e90b6164ba3c23c7263ed58c84192c75698c))
* **mobile:** comfort collections and the hard day mode ([a56ba9e](https://github.com/xrmstrxng/tdah-helper/commit/a56ba9e8eade1263a9eb3f036686ede4aff2b6fd))
* **mobile:** continue bullet and numbered lists as you type, and show list items with their marker ([1c9aa01](https://github.com/xrmstrxng/tdah-helper/commit/1c9aa0110afa0ee67de45a638ae64769ce3e9e95))
* **mobile:** days and status filters take several picks, order button folds and names its pick ([1f06363](https://github.com/xrmstrxng/tdah-helper/commit/1f06363926304b47ae1fb27b0599c6947057ca7b))
* **mobile:** drop the list buttons; typing - or 1. starts a list ([80372a5](https://github.com/xrmstrxng/tdah-helper/commit/80372a5481fe70c6d997d46ff29e59fd1bd46414))
* **mobile:** due flag on home notes with done, postpone and change date ([ca63944](https://github.com/xrmstrxng/tdah-helper/commit/ca6394454af4a51a7a0300809d04b0860f0b0eea))
* **mobile:** export everything as Markdown from Profile ([f38cfd7](https://github.com/xrmstrxng/tdah-helper/commit/f38cfd71153823d7c9f01cda77e597ad9daf84dd))
* **mobile:** fade rows and sections in and out ([754b2b2](https://github.com/xrmstrxng/tdah-helper/commit/754b2b21e2c14b2be78fbd43fff55441e6650431))
* **mobile:** filter sheet shows the three busiest people and places, the rest behind +N ([994c5cb](https://github.com/xrmstrxng/tdah-helper/commit/994c5cbcef4cc96c544fb44d5d9a6ec223293f7a))
* **mobile:** filters sheet with people, places, collections, tags, days and status ([581b8b2](https://github.com/xrmstrxng/tdah-helper/commit/581b8b2df8538a39564f6c20ce6c597fd29512cb))
* **mobile:** fold Profile settings and add a search icon ([8529943](https://github.com/xrmstrxng/tdah-helper/commit/85299438301f981e89b8b6913be1f1b6e8d3fc22))
* **mobile:** follow reduce motion from the preference or the system ([588d06c](https://github.com/xrmstrxng/tdah-helper/commit/588d06cd40038d9361be8ca2fe32e9908e8a90ce))
* **mobile:** heart on notes and four home blocks under today's recaps ([5998a24](https://github.com/xrmstrxng/tdah-helper/commit/5998a244c5f13590c59cff0fc35e02d480467082))
* **mobile:** highlight one now item and up to three more in Echoes, by effective priority ([88c9686](https://github.com/xrmstrxng/tdah-helper/commit/88c9686d4da02b01d8da270d4a5e45c45803b953))
* **mobile:** holding a recaps row opens done, postpone and change date for a dated note ([41d7493](https://github.com/xrmstrxng/tdah-helper/commit/41d749338a0627397f1b4f1336f256e7a2a0d7f7))
* **mobile:** home header with search, today's recaps on home, all on recaps ([2b160e4](https://github.com/xrmstrxng/tdah-helper/commit/2b160e4924f413f937b856fa080deb06270c3414))
* **mobile:** home is the agenda, recaps the stream with search ([19cf07f](https://github.com/xrmstrxng/tdah-helper/commit/19cf07f21d56ce046265820f9fc380a4accafa95))
* **mobile:** home's recap group is labelled next recaps ([15c810d](https://github.com/xrmstrxng/tdah-helper/commit/15c810d6001f1767b5754ec86ac920f81eb262e3))
* **mobile:** import Markdown from a zip ([677b81d](https://github.com/xrmstrxng/tdah-helper/commit/677b81d4d547b7cf481ce0a7a41583ca1768c8bb))
* **mobile:** inbox controls folded into people, places, advanced filters and order ([fe3bd1a](https://github.com/xrmstrxng/tdah-helper/commit/fe3bd1a1dcdd9ecef07af206a31ca3f681ac4bd5))
* **mobile:** keep a yearly event for each person's birthday, updated when the date changes ([7298806](https://github.com/xrmstrxng/tdah-helper/commit/7298806b895e5f80c5dabbd3fc27b31ead8c44d5))
* **mobile:** keep the image buttons under the note text ([cfd727b](https://github.com/xrmstrxng/tdah-helper/commit/cfd727b4912338fe32fdd3a2ca28c9fdba2d569d))
* **mobile:** keep the session in secure storage and refresh access tokens ([f35b4c8](https://github.com/xrmstrxng/tdah-helper/commit/f35b4c8794f10ee3258ebd7cfde2cd3cc26df2c0))
* **mobile:** label Home's dates as 'Para' for the appointment and 'Escrita' for when it was written ([02b1037](https://github.com/xrmstrxng/tdah-helper/commit/02b10373ecc6ecbab57d5230d59b1a79876a3490))
* **mobile:** list the Inbox and Trash and show when changes wait to sync ([8c1a5ab](https://github.com/xrmstrxng/tdah-helper/commit/8c1a5ab4baa4b3a76e0e5b9f855f31a3ad685744))
* **mobile:** lock collections behind Face ID or the passcode ([7441e16](https://github.com/xrmstrxng/tdah-helper/commit/7441e160d291420c27c142a5b483032c4761a6d3))
* **mobile:** manage nested collections, with idea statuses, checklists and art types ([783c29f](https://github.com/xrmstrxng/tdah-helper/commit/783c29f2e546411d46dc55f4b1919f81f482d0e2))
* **mobile:** mark a note Important with one tap and give collections a default priority ([ad20710](https://github.com/xrmstrxng/tdah-helper/commit/ad2071025cb8f22cd0d71d4fb345a4991e439084))
* **mobile:** mark each occurrence done, snoozed for a day or skipped without touching the others ([f1abad1](https://github.com/xrmstrxng/tdah-helper/commit/f1abad17b442f402f01a0e6527283c0c023c93d6))
* **mobile:** micro-interactions, all off under reduce motion ([e554706](https://github.com/xrmstrxng/tdah-helper/commit/e554706628e399d3357ff5565a4598a9baf4b5cf))
* **mobile:** move search onto Recaps and turn the Search tab into Profile ([fcefb51](https://github.com/xrmstrxng/tdah-helper/commit/fcefb519c42105fd45efbd48615dba37adc9d16b))
* **mobile:** offer 'I did it' only on what is due, and show upcoming recaps without actions ([c6eb6df](https://github.com/xrmstrxng/tdah-helper/commit/c6eb6dfa2df4d7b4dd5fa55f97c80388355a4de1))
* **mobile:** offer small, default and large text, with more room ([c2db22f](https://github.com/xrmstrxng/tdah-helper/commit/c2db22f1b79ff5b1845cd13cbd30baddd1606b62))
* **mobile:** on wide web every screen sits in the middle column ([861e9c0](https://github.com/xrmstrxng/tdah-helper/commit/861e9c06c62b6542aac38cd93d28b8d6b9e7a794))
* **mobile:** open a note to edit it, put it in several collections and link it to other notes ([1daeb5f](https://github.com/xrmstrxng/tdah-helper/commit/1daeb5fd1b3e020b4e49dc5966663e1521eb1017))
* **mobile:** pets leave the spaces list ([25109f1](https://github.com/xrmstrxng/tdah-helper/commit/25109f15eeeda85a683d37c7016ac4b83efa3ce5))
* **mobile:** picked people read as navy underlined mentions in the capture text ([69506df](https://github.com/xrmstrxng/tdah-helper/commit/69506df34feb1e5eee1860369bc78076ab36ae15))
* **mobile:** postpone an item to a chosen date and time ([0c4fc26](https://github.com/xrmstrxng/tdah-helper/commit/0c4fc269800de9feb69e42f987e8ff63f2370f64))
* **mobile:** pulse the record dot once after a save ([1efd557](https://github.com/xrmstrxng/tdah-helper/commit/1efd557060b3457ac3e02b5e9435270023b81889))
* **mobile:** rate a note with five stars, @ suggests people while typing ([0d18edc](https://github.com/xrmstrxng/tdah-helper/commit/0d18edc17563c17134630cbfd00defb27e8e4666))
* **mobile:** rating filter as star counts to pick, any number of them ([e85e671](https://github.com/xrmstrxng/tdah-helper/commit/e85e6714b3d1e2161dbe2a6232a7090bbb57e907))
* **mobile:** rebuild Home as a stream with a greeting, a dump bar, today's echoes and recent notes ([c9b41a4](https://github.com/xrmstrxng/tdah-helper/commit/c9b41a443dc754809a139722da89a765fe2c0f97))
* **mobile:** recaps is the inbox of every note, priority picked at capture ([b4520b8](https://github.com/xrmstrxng/tdah-helper/commit/b4520b8a208720aa9961ba0a147e19350e5a957a))
* **mobile:** record a voice note on capture ([61d629c](https://github.com/xrmstrxng/tdah-helper/commit/61d629c44a2fc456ced3eb7c3916ed97b718e249))
* **mobile:** repeat a commitment daily, weekly, monthly, yearly or on a custom rule ([46b1501](https://github.com/xrmstrxng/tdah-helper/commit/46b1501d70d737f8b8f94986c9693372bd05372f))
* **mobile:** require a name on sign-up ([0540a07](https://github.com/xrmstrxng/tdah-helper/commit/0540a07067be1e37689682ae597892bd9c283cc0))
* **mobile:** save the date apart from the note's words, so 'viajar amanhã 10h' becomes 'Viajar' ([e5652bd](https://github.com/xrmstrxng/tdah-helper/commit/e5652bda9dac0b6f70e1992e6a2ec5435d2cec68))
* **mobile:** say recap everywhere a note comes back ([2292e3b](https://github.com/xrmstrxng/tdah-helper/commit/2292e3bb4a73cc817d5d76dd62ed7a95ce1108c5))
* **mobile:** schedule local reminders with Done and Snooze actions that work offline ([23d8ef2](https://github.com/xrmstrxng/tdah-helper/commit/23d8ef29609f2e737efe9d2af6369dcdb62bd3b2))
* **mobile:** search with filters on the recaps tab ([9dec9e5](https://github.com/xrmstrxng/tdah-helper/commit/9dec9e51a62998105b6a01f53cf57620c4dfdca3))
* **mobile:** set notifications per type and quiet hours that let Important things through ([54e1b34](https://github.com/xrmstrxng/tdah-helper/commit/54e1b3476e8cdae52ef16ac7745a10481e122cf2))
* **mobile:** show dates as 'terça " 24 de nov " 09:00' with wine dots ([ef1e8e5](https://github.com/xrmstrxng/tdah-helper/commit/ef1e8e54aca42e8da392369a5be0eb09e1d14625))
* **mobile:** show images on notes and keep them offline ([e695504](https://github.com/xrmstrxng/tdah-helper/commit/e6955042ef2f669f393597dcea0d076c15570560))
* **mobile:** show moods and notes on a monthly calendar ([1f8f5e8](https://github.com/xrmstrxng/tdah-helper/commit/1f8f5e8b0a05da400f0d7f85a5f5d755b7a2a4f8))
* **mobile:** swipe a recaps row left to move it or send it to trash ([9d32985](https://github.com/xrmstrxng/tdah-helper/commit/9d329850633086ac5e3e870bae84740d0d78ff8a))
* **mobile:** take a photo for a note ([dfa6b4f](https://github.com/xrmstrxng/tdah-helper/commit/dfa6b4f5035398466312235b2b9b35c1b4901e1f))
* **mobile:** the inbox is Aleatoriedades and the first choice in move to ([ea31ff5](https://github.com/xrmstrxng/tdah-helper/commit/ea31ff52f568b3b92ae936501312ccf1eec8e947))
* **mobile:** tuck a note's settings behind one button and show all three priorities ([0ee1258](https://github.com/xrmstrxng/tdah-helper/commit/0ee12582ff0ec620a2734b1e772307f1dfa04efe))
* **mobile:** turn capture into a sheet with About, Spaces and four ways to bring a note back ([0df2b7f](https://github.com/xrmstrxng/tdah-helper/commit/0df2b7f6e2857827c6fae0f2913573ab52595835))
* **mobile:** turn Today into Echoes, grouped by today, scheduled and later, with Done and Later ([3ce9ad7](https://github.com/xrmstrxng/tdah-helper/commit/3ce9ad7564407ba7fd91a503a34db594ee0d26cf))
* **mobile:** use a sidebar and a today rail on wide screens ([70fbda9](https://github.com/xrmstrxng/tdah-helper/commit/70fbda99fc427c31f6ea1b1895afabda7b976a7d))
* **ui:** add a high contrast palette at 7:1 ([82b8235](https://github.com/xrmstrxng/tdah-helper/commit/82b823564965e509954945a41ef9f65df7b39834))
* **ui:** add the readable font preference ([a47b3b1](https://github.com/xrmstrxng/tdah-helper/commit/a47b3b117ca0630a47d70b6cbb12716e0d85b108))
* **ui:** icon-only round button for toolbars ([16f258f](https://github.com/xrmstrxng/tdah-helper/commit/16f258f0f47ed653419ce1192fe239beccd59a7f))
* **ui:** keep the record button wine with a token of its own ([11b1814](https://github.com/xrmstrxng/tdah-helper/commit/11b18141ae434ffe54663fb87dedf4bb7742b376))
* **ui:** logo dot in wine again, like the record button ([22a0509](https://github.com/xrmstrxng/tdah-helper/commit/22a050944330c0c7045c3104fb153607e624231e))
* **ui:** navy accent instead of wine, which read as a warning ([c09f44c](https://github.com/xrmstrxng/tdah-helper/commit/c09f44ce390db511948f44a96fab741671c62181))
* **ui:** replace the four themes with the rec.to theme in light and dark ([3dacc5d](https://github.com/xrmstrxng/tdah-helper/commit/3dacc5d5d0543b6d2ce9ff8a81d95707ac1f59e8))
* **ui:** small button size for quiet links ([a4a2928](https://github.com/xrmstrxng/tdah-helper/commit/a4a29285afa5785ded7cd3dbba83cfdaed9080b7))
* **ui:** use one slightly lighter wine for the accent in light and dark, icons included ([a4eb449](https://github.com/xrmstrxng/tdah-helper/commit/a4eb4492903370460be899d3f29665faa5be1284))


### Bug Fixes

* **core:** an all-day item is late from the next day only, typed time applies as it is read ([3048f9d](https://github.com/xrmstrxng/tdah-helper/commit/3048f9dd691ca62f4601b4900e97fba050ef6abe))
* **mobile:** auto-archive only after a sync from this session, not on stale data ([c2767d6](https://github.com/xrmstrxng/tdah-helper/commit/c2767d62059a857cfd341cd22178108277b27127))
* **mobile:** capture on the web no longer raises errors over its toolbar ([5a9c507](https://github.com/xrmstrxng/tdah-helper/commit/5a9c5070b281e70213d37bc8459ea0dad1e418d2))
* **mobile:** capture toolbar rides the keyboard, picture icon, keyboard opens by itself ([7f11de0](https://github.com/xrmstrxng/tdah-helper/commit/7f11de072f6dad4ec09332a5eb714666214d85cf))
* **mobile:** center the record button in its own column so the tab bar is symmetric ([ad5544a](https://github.com/xrmstrxng/tdah-helper/commit/ad5544a2bf78b1ce412ad6d9a472d97ceee00ad4))
* **mobile:** docked capture toolbar, no tab transition, no heart glyphs, calmer fact card ([3fcb480](https://github.com/xrmstrxng/tdah-helper/commit/3fcb4804e8235cc1a637d00f8f8809acb5a267bf))
* **mobile:** done and back sit at the top right of the filters sheet ([813472c](https://github.com/xrmstrxng/tdah-helper/commit/813472cb5dac4e7dcc0bb2871b0cfcb6aa6ebc47))
* **mobile:** empty the capture draft once the note is saved ([f413cc2](https://github.com/xrmstrxng/tdah-helper/commit/f413cc2714bf8e80b1b99adf693d4c1824ee4037))
* **mobile:** finish moving the image buttons out of the note settings ([074c247](https://github.com/xrmstrxng/tdah-helper/commit/074c2478cec4c829b80cacb6231145eaf971e3ad))
* **mobile:** gesture root view around the app, so swipeable rows work ([a2fec16](https://github.com/xrmstrxng/tdah-helper/commit/a2fec16bc225af99a294984d5ef4c14228ab4b20))
* **mobile:** go Home after capturing from a link, when there is no screen to go back to ([4042bc2](https://github.com/xrmstrxng/tdah-helper/commit/4042bc2fed700f9f4bd77cb2cc4b11ba78d86df6))
* **mobile:** holding a postponed note on recaps opens its sheet too ([dc9bd95](https://github.com/xrmstrxng/tdah-helper/commit/dc9bd957237a717c56668426f2f39c12c2f34ee3))
* **mobile:** home header shows the logo symbol without the wordmark ([cc47f2d](https://github.com/xrmstrxng/tdah-helper/commit/cc47f2d0d0845d4c402f294b3095defbad433680))
* **mobile:** home, recaps and search lists make room for the keyboard ([63134ac](https://github.com/xrmstrxng/tdah-helper/commit/63134ac2835b5f8d4cea39a48d182c0bca295f40))
* **mobile:** keep each tab in an equal column when the router passes its own style ([9146db2](https://github.com/xrmstrxng/tdah-helper/commit/9146db209e4ba95368defb1f83dedd38be27b13b))
* **mobile:** list snoozed items on their day, same weight for Done and Later ([69c3214](https://github.com/xrmstrxng/tdah-helper/commit/69c3214c7614144f218dbf7fb6caf5165a6d7666))
* **mobile:** make the app bundle for phones and run in Expo Go ([4627900](https://github.com/xrmstrxng/tdah-helper/commit/46279002dc7bb68f40b7c5f6a9dc33fe400be2d3))
* **mobile:** move to offers random stuff only as a last link, only for a note in a space ([7aaa3db](https://github.com/xrmstrxng/tdah-helper/commit/7aaa3db8b5402827b4151c6ab1a399d32f4e18e3))
* **mobile:** neutral strong card, room under labels and in the capture header ([dbeb766](https://github.com/xrmstrxng/tdah-helper/commit/dbeb766578612a881be3cf26c5e78dbe3eb95346))
* **mobile:** opaque tab bar without the blur ([f6b9cc7](https://github.com/xrmstrxng/tdah-helper/commit/f6b9cc7ec4e1e168d8a62417cd53936c8ab561fd))
* **mobile:** open capture as a modal sheet so its header is not covered on iOS ([5358156](https://github.com/xrmstrxng/tdah-helper/commit/5358156f6ee6677dfbc8d06d5bdbd5732210109d))
* **mobile:** outlined done button in the due sheet and on the note page ([8a2842c](https://github.com/xrmstrxng/tdah-helper/commit/8a2842c89498f58359c66e343a8acbc4d5ebfd49))
* **mobile:** postponing a one-off event is written to its occurrence row ([04dd3f6](https://github.com/xrmstrxng/tdah-helper/commit/04dd3f6a15755c03db277f02789bf3abd258d446))
* **mobile:** snoozed items move day, calm Done, Geist everywhere ([9d384f7](https://github.com/xrmstrxng/tdah-helper/commit/9d384f7b05de7a94afca283ebf538ae9c8b23707))
* **mobile:** stop flashing Offline for a moment every time the app reopens ([fbc158f](https://github.com/xrmstrxng/tdah-helper/commit/fbc158f168733ba7823818e682ede6d6d7b45857))
* **mobile:** swiped rows keep their background, slide without friction, shorter actions ([a0c5095](https://github.com/xrmstrxng/tdah-helper/commit/a0c509543826972a8ce8b4fcece4148192106260))
* **mobile:** the action sheet rises with the keyboard and scrolls ([29cb2d6](https://github.com/xrmstrxng/tdah-helper/commit/29cb2d6d24c3c987a4a297682f1e45e0558888ba))
* **mobile:** the capture field on the web no longer shows the browser's focus ring ([f50077f](https://github.com/xrmstrxng/tdah-helper/commit/f50077fe1c41a16fa41b2284786c81483e26f79b))
* **mobile:** the Inbox space lists its notes again ([6f52ee2](https://github.com/xrmstrxng/tdah-helper/commit/6f52ee2416bb809a1e11a96840319789f70f3c44))
* **mobile:** the lint on CI sees Expo's process.env types ([0529d9c](https://github.com/xrmstrxng/tdah-helper/commit/0529d9cee76d16e624b4ef9c2af960dbfaa45a47))
* **mobile:** the recaps inbox shows the day a postponed note comes back ([be56458](https://github.com/xrmstrxng/tdah-helper/commit/be5645825178479fa34cb396a268629e39846229))
* **mobile:** tighten the note page and give its settings room to breathe ([37ef865](https://github.com/xrmstrxng/tdah-helper/commit/37ef8654617e335cbde74caf29ba6967b9aa0144))
* **mobile:** voice recordings go up through the native uploader ([fafc1fd](https://github.com/xrmstrxng/tdah-helper/commit/fafc1fdfd0b8d28dff1b4ef9689bd611c5ffc5a7))


### Documentation

* **repo:** add agent guides, READMEs in English and Portuguese and community files ([1fb89cf](https://github.com/xrmstrxng/tdah-helper/commit/1fb89cf49459a70fd64fd99bcb2c433e55a51b1b))
* **repo:** audit docs and write the Phase 1 review summary ([ce81681](https://github.com/xrmstrxng/tdah-helper/commit/ce816816aef78228f09c0d32c0b754044b9a73ca))
* **repo:** audit docs and write the Phase 2 review summary ([1fc159c](https://github.com/xrmstrxng/tdah-helper/commit/1fc159cda675de34a8c8cbb56ed200666d573212))


### Refactoring

* **repo:** rename the product to rec.to and the packages to [@recto](https://github.com/recto) ([2c96cb8](https://github.com/xrmstrxng/tdah-helper/commit/2c96cb8e3c8933e4c9de7de004f2843d86e986c2))
</details>

<details><summary>api: 0.2.0</summary>

## [0.2.0](https://github.com/xrmstrxng/tdah-helper/compare/api-v0.1.0...api-v0.2.0) (2026-12-11)


###   BREAKING CHANGES

* **repo:** packages are now published under @recto/*, and the app's URL scheme, slug and placeholder bundle identifiers changed to recto.

### Features

* **api,mobile:** the account can be deleted for good from Profile ([eba87bc](https://github.com/xrmstrxng/tdah-helper/commit/eba87bc4491627a92f4c04a574713ae09a3d236f))
* **api:** accept device changes on POST /v1/sync/upload ([bcbaed9](https://github.com/xrmstrxng/tdah-helper/commit/bcbaed99051e6381e3a032696da2a57a64acc4dc))
* **api:** add attachments with presigned uploads ([f0f30be](https://github.com/xrmstrxng/tdah-helper/commit/f0f30be013bd96ab4f35abe55125ae560a3c3f12))
* **api:** add Drizzle with migrations on boot and the users table ([476c640](https://github.com/xrmstrxng/tdah-helper/commit/476c640f7bf0a238f789dab5df6e348ed59b54be))
* **api:** add email and password sign-up and sign-in with Better Auth ([4bc8efc](https://github.com/xrmstrxng/tdah-helper/commit/4bc8efcc6874953a1f7ce922e50d78a6f25222bd))
* **api:** add events, occurrences and reminders, synced to devices ([854548c](https://github.com/xrmstrxng/tdah-helper/commit/854548ce6ee7f5b62eefae915dfdf64550ae8f48))
* **api:** add NestJS skeleton with health checks, Problem Details and OpenAPI docs ([205cdcd](https://github.com/xrmstrxng/tdah-helper/commit/205cdcd26ad2bdd0dcca6ab7a0051cf1851d48ee))
* **api:** add notes and collections tables and create system collections on sign-up ([89f1ce1](https://github.com/xrmstrxng/tdah-helper/commit/89f1ce101f2ce28b2a292df1ebc2da94866a967e))
* **api:** add ownership helpers for repositories ([cf1611c](https://github.com/xrmstrxng/tdah-helper/commit/cf1611ceff39a0220c98773efeb0983360b6d80e))
* **api:** add refresh and sign-out ([39e78f4](https://github.com/xrmstrxng/tdah-helper/commit/39e78f442f59a002f39bb4c15e52873ea8f8d2ae))
* **api:** enforce collection, link and tag rules and sync tags, links and field suggestions ([1b2aabc](https://github.com/xrmstrxng/tdah-helper/commit/1b2aabc275700e515a6090ab06ead3c930b59ee5))
* **api:** favorite column on notes ([eb439aa](https://github.com/xrmstrxng/tdah-helper/commit/eb439aafcad14ade0b1ab33ef9a5138f9f462798))
* **api:** protect every route by default and add GET /v1/me ([7250f3f](https://github.com/xrmstrxng/tdah-helper/commit/7250f3f37a746c9248799fd855fbda33675dc12a))
* **api:** purge items that stayed in Trash for more than 30 days ([60bddf9](https://github.com/xrmstrxng/tdah-helper/commit/60bddf9237c20901d7950ccff6184e1cfc2168f1))
* **api:** rate limit sign-up, sign-in, refresh and sign-out ([8dd3279](https://github.com/xrmstrxng/tdah-helper/commit/8dd3279e60372ee58a1a08bbb7aac09a9a1b5301))
* **api:** rating column on notes ([53a662f](https://github.com/xrmstrxng/tdah-helper/commit/53a662f96150527ef530222926a5270730a990bd))
* **api:** run PowerSync and issue sync tokens ([4620be2](https://github.com/xrmstrxng/tdah-helper/commit/4620be2131a9d49acb2a70d258b3d46563bad4cf))
* **api:** sign download URLs for uploaded attachments ([22b77df](https://github.com/xrmstrxng/tdah-helper/commit/22b77df35750619e06a5f0bed068b090ac7825ad))
* **api:** sync user preferences and notification settings, one row per user and per type ([b6782e0](https://github.com/xrmstrxng/tdah-helper/commit/b6782e028fbbf5d5c1447beaa95edafbcbad843d))
* **api:** transcribe voice recordings with a self-hosted Whisper ([0d80ae3](https://github.com/xrmstrxng/tdah-helper/commit/0d80ae3678909e7b3a342d9484170f85f31ff8b6))
* **core:** compute repeating occurrences, with the 31st falling on the month's last day ([014e433](https://github.com/xrmstrxng/tdah-helper/commit/014e4337efb8b8fd9e388bee5038b4357d929a54))
* **mobile:** add people with sections, optional detail questions and tags ([d0f58ac](https://github.com/xrmstrxng/tdah-helper/commit/d0f58ac17e804991aafbecde5d5967cbfad00107))
* **mobile:** add Spaces with people, pets and places as profiles, and a cleaner profile page ([827652c](https://github.com/xrmstrxng/tdah-helper/commit/827652cc163a2620458698f30db9d6228046b4e6))
* **mobile:** add the mood of the day on Home, one tap to pick and again to clear, synced ([5039ee4](https://github.com/xrmstrxng/tdah-helper/commit/5039ee45843b2c426075e3a1f5b3a0325bf6b956))
* **mobile:** comfort collections and the hard day mode ([a56ba9e](https://github.com/xrmstrxng/tdah-helper/commit/a56ba9e8eade1263a9eb3f036686ede4aff2b6fd))
* **ui:** add a high contrast palette at 7:1 ([82b8235](https://github.com/xrmstrxng/tdah-helper/commit/82b823564965e509954945a41ef9f65df7b39834))


### Bug Fixes

* **api:** reject a second row for the same note, link or tag pair instead of blocking sync ([1d57925](https://github.com/xrmstrxng/tdah-helper/commit/1d57925b771552ce9f253193ddf641279cb4af68))
* **api:** schedule background jobs on startup ([0ade9ac](https://github.com/xrmstrxng/tdah-helper/commit/0ade9ac21f1a9abe8eddc65b9e690be361892250))
* **api:** snoozed_until uploads become dates, so a postpone no longer breaks sync ([dc226fb](https://github.com/xrmstrxng/tdah-helper/commit/dc226fb95d45e2b8035609ef276861040a13d726))
* **api:** stop rate limiting session refresh and sign-out, which locked out shared IPs ([6d6cf50](https://github.com/xrmstrxng/tdah-helper/commit/6d6cf5021b0f97c008a7d8846dd7571ba179a01f))


### Documentation

* **api:** document the sync upload contract and regenerate openapi.json ([899c336](https://github.com/xrmstrxng/tdah-helper/commit/899c33653f23bd9c9bd9819ad7c5bd75bbc43933))
* **repo:** add agent guides, READMEs in English and Portuguese and community files ([1fb89cf](https://github.com/xrmstrxng/tdah-helper/commit/1fb89cf49459a70fd64fd99bcb2c433e55a51b1b))


### Refactoring

* **repo:** rename the product to rec.to and the packages to [@recto](https://github.com/recto) ([2c96cb8](https://github.com/xrmstrxng/tdah-helper/commit/2c96cb8e3c8933e4c9de7de004f2843d86e986c2))
</details>

<details><summary>core: 0.2.0</summary>

## [0.2.0](https://github.com/xrmstrxng/tdah-helper/compare/core-v0.1.0...core-v0.2.0) (2026-12-11)


###   BREAKING CHANGES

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
</details>

<details><summary>contracts: 0.2.0</summary>

## [0.2.0](https://github.com/xrmstrxng/tdah-helper/compare/contracts-v0.1.0...contracts-v0.2.0) (2026-12-11)


###   BREAKING CHANGES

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
</details>

<details><summary>ui: 0.2.0</summary>

## [0.2.0](https://github.com/xrmstrxng/tdah-helper/compare/ui-v0.1.0...ui-v0.2.0) (2026-12-11)


###   BREAKING CHANGES

* **repo:** packages are now published under @recto/*, and the app's URL scheme, slug and placeholder bundle identifiers changed to recto.

### Features

* **mobile:** a done dated note shows a green check on recaps ([c193294](https://github.com/xrmstrxng/tdah-helper/commit/c193294937cf1b5b8ec88dc775fa1a153e444f76))
* **mobile:** add Preferences for appearance, text size, lists, language, Home summary and archiving ([9ad0875](https://github.com/xrmstrxng/tdah-helper/commit/9ad08755475e422232f0cf4aff0885c3b74640e2))
* **mobile:** add sign-up and sign-in screens with protected routes ([972a6a6](https://github.com/xrmstrxng/tdah-helper/commit/972a6a68e2fb6a1e6ca5ab0d1c29241541a1c35c))
* **mobile:** add the rec.to logo, app icon, splash screen and favicon ([c0a93ab](https://github.com/xrmstrxng/tdah-helper/commit/c0a93ab8fc1a621dc1ac7824d8dfc148957035f2))
* **mobile:** color the mood faces from green to wine ([6cc2e90](https://github.com/xrmstrxng/tdah-helper/commit/6cc2e90b6164ba3c23c7263ed58c84192c75698c))
* **mobile:** fade rows and sections in and out ([754b2b2](https://github.com/xrmstrxng/tdah-helper/commit/754b2b21e2c14b2be78fbd43fff55441e6650431))
* **mobile:** fold Profile settings and add a search icon ([8529943](https://github.com/xrmstrxng/tdah-helper/commit/85299438301f981e89b8b6913be1f1b6e8d3fc22))
* **mobile:** follow reduce motion from the preference or the system ([588d06c](https://github.com/xrmstrxng/tdah-helper/commit/588d06cd40038d9361be8ca2fe32e9908e8a90ce))
* **mobile:** offer small, default and large text, with more room ([c2db22f](https://github.com/xrmstrxng/tdah-helper/commit/c2db22f1b79ff5b1845cd13cbd30baddd1606b62))
* **mobile:** open a note to edit it, put it in several collections and link it to other notes ([1daeb5f](https://github.com/xrmstrxng/tdah-helper/commit/1daeb5fd1b3e020b4e49dc5966663e1521eb1017))
* **ui:** add a high contrast palette at 7:1 ([82b8235](https://github.com/xrmstrxng/tdah-helper/commit/82b823564965e509954945a41ef9f65df7b39834))
* **ui:** add rounded corners, a password field with show and hide, and centered button labels ([2890856](https://github.com/xrmstrxng/tdah-helper/commit/28908562a917729ec98ee88e3b7208ba904d832f))
* **ui:** add the readable font preference ([a47b3b1](https://github.com/xrmstrxng/tdah-helper/commit/a47b3b117ca0630a47d70b6cbb12716e0d85b108))
* **ui:** add theme tokens for all themes with a WCAG AA contrast test ([b08b3f7](https://github.com/xrmstrxng/tdah-helper/commit/b08b3f7a9601205a08ca279350af80889399b7bf))
* **ui:** chips fill from the inside, the logo dot can blink once ([262c887](https://github.com/xrmstrxng/tdah-helper/commit/262c887640ece43e108c37f0610a9c8ad7d809dc))
* **ui:** icon-only round button for toolbars ([16f258f](https://github.com/xrmstrxng/tdah-helper/commit/16f258f0f47ed653419ce1192fe239beccd59a7f))
* **ui:** keep the record button wine with a token of its own ([11b1814](https://github.com/xrmstrxng/tdah-helper/commit/11b18141ae434ffe54663fb87dedf4bb7742b376))
* **ui:** late text tone, the wine for what is overdue ([8cdf094](https://github.com/xrmstrxng/tdah-helper/commit/8cdf094b1178c1702115c1b842752ef47d500ff6))
* **ui:** let Button take a layout style ([1828680](https://github.com/xrmstrxng/tdah-helper/commit/182868015b8a6f9958ebd6d2a0a04bd7880dae1e))
* **ui:** logo dot in wine again, like the record button ([22a0509](https://github.com/xrmstrxng/tdah-helper/commit/22a050944330c0c7045c3104fb153607e624231e))
* **ui:** navy accent instead of wine, which read as a warning ([c09f44c](https://github.com/xrmstrxng/tdah-helper/commit/c09f44ce390db511948f44a96fab741671c62181))
* **ui:** replace the four themes with the rec.to theme in light and dark ([3dacc5d](https://github.com/xrmstrxng/tdah-helper/commit/3dacc5d5d0543b6d2ce9ff8a81d95707ac1f59e8))
* **ui:** set the wordmark in bold with the logo's straight r and a centered dot ([a10aaac](https://github.com/xrmstrxng/tdah-helper/commit/a10aaac468d8615ab192a9b993b553a774aea629))
* **ui:** small button size for quiet links ([a4a2928](https://github.com/xrmstrxng/tdah-helper/commit/a4a29285afa5785ded7cd3dbba83cfdaed9080b7))
* **ui:** space the wordmark dot evenly and stand the wordmark on the symbol's baseline ([4d136f8](https://github.com/xrmstrxng/tdah-helper/commit/4d136f848a945b9d9508d73679f6661b3b0e8967))
* **ui:** use one slightly lighter wine for the accent in light and dark, icons included ([a4eb449](https://github.com/xrmstrxng/tdah-helper/commit/a4eb4492903370460be899d3f29665faa5be1284))


### Bug Fixes

* **mobile:** capture on the web no longer raises errors over its toolbar ([5a9c507](https://github.com/xrmstrxng/tdah-helper/commit/5a9c5070b281e70213d37bc8459ea0dad1e418d2))
* **mobile:** snoozed items move day, calm Done, Geist everywhere ([9d384f7](https://github.com/xrmstrxng/tdah-helper/commit/9d384f7b05de7a94afca283ebf538ae9c8b23707))
* **ui:** use a deeper red instead of the pinkish one in dark mode ([5b606bb](https://github.com/xrmstrxng/tdah-helper/commit/5b606bbeb629eda62308b8eaca8ed5934c8c11dc))


### Refactoring

* **repo:** rename the product to rec.to and the packages to [@recto](https://github.com/recto) ([2c96cb8](https://github.com/xrmstrxng/tdah-helper/commit/2c96cb8e3c8933e4c9de7de004f2843d86e986c2))
</details>

---
This PR was generated with [Release Please](https://github.com/googleapis/release-please). See [documentation](https://github.com/googleapis/release-please#release-please).