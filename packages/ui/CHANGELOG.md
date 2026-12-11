# Changelog

## [0.2.0](https://github.com/xrmstrxng/tdah-helper/compare/ui-v0.1.0...ui-v0.2.0) (2026-12-11)


### ⚠ BREAKING CHANGES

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
