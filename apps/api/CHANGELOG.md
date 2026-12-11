# Changelog

## [0.2.0](https://github.com/xrmstrxng/tdah-helper/compare/api-v0.1.0...api-v0.2.0) (2026-12-11)


### ⚠ BREAKING CHANGES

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
