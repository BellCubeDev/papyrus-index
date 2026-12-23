# The Papyrus Index

[![Components made with React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)](https://react.dev/)
[![Built with Next.js](https://img.shields.io/badge/Next-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Packages managed via pnpm](https://img.shields.io/badge/pnpm-%234a4a4a.svg?style=for-the-badge&logo=pnpm&logoColor=f69220)](https://pnpm.io/)
[![Commit Formatting dictated by gitmoji](https://img.shields.io/badge/gitmoji-%20😜%20😍-FFDD67.svg?style=for-the-badge)](https://gitmoji.dev)

The Papyrus Index is a project to provide indexing, useful searching, and documentation for all developer-oriented Papyrus functions, properties, and events&mdash;for all Papyrus-using games.

> [!TIP]
> If you're looking to track development, check out the [`development` branch](https://github.com/BellCubeDev/papyrus-index/tree/development). The default branch is `production`.

Site deployed at https://papyrus.bellcube.dev/ from the [`production` branch](https://github.com/BellCubeDev/papyrus-index/tree/production)

[![Deployed at https://papyrus.bellcube.dev](https://img.shields.io/badge/Deployed%20At-papyrus.bellcube.dev-blue?style=for-the-badge)](https://papyrus.bellcube.dev/)
[![Image depicting GitHub Workflow status](https://img.shields.io/github/actions/workflow/status/BellCubeDev/papyrus-index/build.yaml?branch=production&style=for-the-badge)](https://papyrus.bellcube.dev/)



## Why Does This Exist?
The Papyrus Index was born largely out of frustration (as many great projects are). Searching for a Papyrus extender that enabled the features you want to use in your script can be&hellip; annoying, to say the least. Aside from this project, there's not even a centralized list of Papyrus extenders, let alone a searchable one. Even finding the correct function to use in the vanilla Papyrus language can be a pain, honestly.

## How It Works
The Papyrus Index uses a custom-built JS parser for the Papyrus language to extract a ton of relevant information. We store the Papyrus scripts we want to index in [`data/`](./data/), and everything is separated out by game. After separating scripts by game, we further divide scripts by their "sources"&mdash;where the script came from. This might be the vanilla game, script extender, an xSE plugin, or even a regular mod that intentionally gives developers a way to interact with it. Multiple sources may contain versions of a script&mdash;most commonly seen with the vanilla game and the game's script extender.

The extracted information is initially stored in a JSON-compatible data structure. When it comes time to use the data, we typically uses an "indexed" version of the data, which replaces names of things (e.g. the name of a struct) with references to the original data (e.g. the actual struct object). This is significantly easier for a developer to work with, but, crucially, cannot be serialized (no saving to disk, no sending over the network) because of the circular data structure.

The website also fetches documentation from the following sources:
* The game's CK wiki (or a fallback if the game doesn't have its own CK wiki; e.g. Starfield uses FO4's CK wiki)
    * To parse the CK wiki, your machine must have PHP, Composer, the XML and CURL extensions for PHP installed so it can run [Parsoid](https://www.mediawiki.org/wiki/Parsoid) (the official PHP-based parser for the MediaWiki format—and the only good option out there).
* TODO: The GitHub Wiki for the mod (if applicable)
* TODO: The GitHub Wiki for the Papyrus Index <!-- can be grabbed via `git clone https://github.com/BellCubeDev/papyrus-index.wiki.git` -->

We then use this data to generate the site. The website is a static site built with Next.js.

## Setting Up Your Environment
To set up your environment, you need to install the following tools:
* [Node.js](https://nodejs.org/en/download/) (LTS version recommended)
* [pnpm](https://pnpm.io/installation) (a speedy package manager for Node.js)
* [PHP 8.3](https://www.php.net/downloads) (the runtime pinned in CI)
    * PHP XML extension
    * PHP CURL extension
    * PHP mbstring extension
    * PHP intl extension (used when normalizing wiki page titles)
* [Composer](https://getcomposer.org/download/) (a dependency manager for PHP)

Once those tools are installed, clone this repository and run the following command in the root of the project:
```bash
pnpm install
```
This will install all the dependencies for the project.

Use PHP 8.3 for both Composer installation and the build. The Parsoid fork merges upstream **v0.24.3** (`87a14a66517d9bd2b35ec99a564be7e53ea0aafa`), which requires `php >=8.3.0`. PHP 8.3 is the minimum supported runtime and the version selected for the fork's standalone CI. The upgrade removes the obsolete `register_argc_argv` check and defines the standalone `fatalError` handler. CI selects PHP explicitly before installing dependencies so runner image updates cannot change the runtime.

The [fork merge](https://github.com/BellCubeDev/forked-mediawiki-services-parsoid/commit/b28c5d2dfae2635618b97ecb7217f5b23a3a7535) preserves the `parsoid-service` package name/version and complete PHP package contents, the Papyrus Index user agent (HTTP and statistics), and its Composer audit configuration. The upstream user-agent conflict was resolved in favor of the Papyrus Index identity. The fork also explicitly requires `ext-intl` for wiki title normalization and includes standalone PHP 8.3 CI and regression checks.

Wiki fetching shares its concurrency setting with Next.js through `src/buildConcurrency.ts`. It must not import `next.config.ts`: doing so initializes the class-name minifier inside rendering workers, where its automatic cleanup can delete active build output.

After installation, verify offline parsing and CLI error reporting with:
```bash
bash .github/scripts/parsoid-smoke.sh
```

Upgrade validation on PHP 8.3.37: all 9,273 Parsoid PHPUnit tests (13,441 assertions), standalone regression checks, Composer platform requirements, and a frozen pnpm installation passed. Invalidating `IncrementSkillBy - Game` and `IncrementSkill - Game` in an isolated copy of the wiki cache produced fresh UESP HTML, persisted successful cache entries, and matching subsequent warm reads.

Once that's done, you can run the following command to start the development server:
```bash
pnpm run dev
```

Alternatively, you can run the following command to build the project:
```bash
pnpm run build
```
The built output can be found in the `out/` directory. You can run the following command to start a local server to view the built output:
```bash
pnpm exec serve out
```
