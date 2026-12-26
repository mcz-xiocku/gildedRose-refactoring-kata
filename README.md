# Gilded Rose Refactoring Kata in TypeScript

My take on the Gilded Rose kata: put the legacy `updateQuality` under test, refactor it in small steps, then add the "Conjured" items.

The kata was created by Terry Hughes. The starting point is the `TypeScript/` folder of [Emily Bache's repository](https://github.com/emilybache/GildedRose-Refactoring-Kata) (MIT licence, see [license.txt](license.txt)), imported unchanged in the first commit. The requirements are in [GildedRoseRequirements.md](GildedRoseRequirements.md).

## Install and run

Node 22, 24 or 26 (tested on all three; `.nvmrc` selects 26) and npm.

```sh
npm install     # or npm ci: the lock file is tracked
npm test        # Jest: unit tests, snapshots, coverage of app/
npm run build   # compiles app/ and the simulation to dist/
npm start       # builds, then prints the 30-day simulation
```

`npm test` runs `jest --ci`, so a missing snapshot is a failure instead of being written silently. To update the snapshots on purpose: `npm test -- -u`.

## How to read the history

`git log --reverse` tells the story, and every commit message says why. This README is the last commit.

1. **Import** (1 commit): the kata as provided, so that every later change is a diff against the original.
2. **Tooling** (2 commits): Jest as the only test runner, a build that writes to `dist/`, `npm start`.
3. **Safety net** (2 commits): characterization tests, then a snapshot of 728 combinations, both written against the untouched code.
4. **Refactoring** (5 commits), one idea each: name the current item, one branch per item family, move each branch into a function, state each rule the way the requirements do, choose the rule through a table. No snapshot changes in any of them.
5. **Conjured** (2 commits): the tests first, then the rule. The snapshot diff of the second commit shows what the feature changes: "Conjured Mana Cake" lines and nothing else.

Some commits are red on purpose. The first three still carry the kata's failing placeholder tests, and the commit that specifies Conjured items fails 11 of its 19 new tests until the next one implements them.

## Design

All the logic is in [app/gilded-rose.ts](app/gilded-rose.ts).

- `categoryOf(name)` is the only place that recognises an item. It returns a `Category`, a closed union of five strings.
- `UPDATE_BY_CATEGORY` maps each category to its rule. Its type is `Record<Category, ...>`, so a category without a rule does not compile.
- Each rule is a function of a few lines that reads like its sentence in the requirements. Two helpers hold the bounds (0 and 50), and the Conjured rule is written as twice `normalDailyLoss`.
- `updateQuality` is a loop of one line.

Why not one class per kind of item? `Item` must not change, so classes would only wrap it: five rules fit in five small functions and one table. Adding a category takes a constant, a member of the union, a line in `categoryOf`, a rule and its entry in the table. The compiler checks that the union and the table agree, not that `categoryOf` returns every category.

## Assumptions and preserved behaviour

The legacy code does things the requirements do not mention. A refactoring must not change them, so they are kept and pinned by the tests grouped under "behaviour the requirements do not describe":

- Aged Brie gains 2 quality per day once its sell-by date has passed.
- A quality outside 0..50 is not clamped: a normal item at 60 goes to 59, and one at -5 stays at -5.
- Sulfuras never changes, whatever its quality: it is not forced to 80.
- The special names are matched exactly: `aged brie` and `Sulfuras` are normal items.
- `updateQuality` updates the items in place and returns the same array.

My own assumptions:

- Names are strings, `sellIn` and `quality` are whole numbers. With fractions the refactored rules differ from the legacy code at the bounds and thresholds, and a name that is not a string now throws.
- An item is Conjured when its name starts with `Conjured`, case-sensitive, so `Conjured Aged Brie` is a Conjured item and degrades. It loses 2 quality per day, 4 once its date has passed, never goes below 0, and its quality is not clamped either.
- `noImplicitAny` stays off: turning it on means typing the constructor of `Item`, which the kata forbids.
- The tooling is the kata's: its dependencies (TypeScript 4.9, Jest 29) minus the ones nothing used, with nothing upgraded and no linter, formatter or CI added, so that the diff stays about the code.

## Questions for the business

- Aged Brie gaining 2 per day after its date: intended, or an accident of the old code?
- What should happen to an item whose quality is outside 0..50, or to a Sulfuras that is not at 80?
- Is "Conjured" a name prefix, and can an item be both Conjured and special, like a conjured Aged Brie?
- Should "Backstage passes" cover every concert, rather than the single TAFKAL80ETC name?

## With more time

- Upgrade TypeScript and ts-jest together, so that the whole project type-checks in one `tsc` run. Today only `app/` and the simulation go through the build; ts-jest type-checks the tests when they run.
- Property-based tests that keep the legacy `updateQuality` as an oracle, to compare old and new code over generated inputs instead of a fixed grid.
- Get the answers to the questions above, then remove or keep each legacy quirk for good.

## Use of AI

This kata was done with Claude Code; every commit carries a `Co-Authored-By: Claude` trailer.

- The brief came first, in two phases: my own research (reading the exercise, the history of the kata, web research), then an analysis of the kata with Claude. The brief merges the two. It sets the constraints (never touch `Item`, no rewrite, snapshots written only twice, a reason in every commit message) and the order of the steps.
- Claude then wrote the code, the tests and the commit messages, and ran the checks, one step at a time. It stopped at the end of each step, and I reviewed the code before giving the go-ahead for the next one. Where a choice was open it proposed options and I chose: the Node version, the narrowed build, the compile target, keeping `leaveUnchanged` for Sulfuras, `jest --ci`, renaming the Backstage thresholds. Its other choices are explained in the commit messages.
- The full diff was then reviewed by a second Claude agent, which was given the diff, the history and the requirements but not the first one's conclusions. Its findings were fixed in the commits they belong to rather than in catch-up commits, so the history was rewritten after that review: this is why the rule rewrite is split in two commits, and why the first of the two carries a later date than the four commits after it.
