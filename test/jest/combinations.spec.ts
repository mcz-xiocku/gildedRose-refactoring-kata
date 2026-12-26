import { Item, GildedRose } from '@/gilded-rose';

/**
 * Wide safety net for the refactoring, using [Jest Snapshot](https://goo.gl/fbAQLP).
 *
 * It runs one day of `updateQuality` for every combination of the values
 * below and stores one snapshot per item name, one line per combination.
 * The snapshot records what the code does, without judging it: a
 * refactoring must leave it untouched, and only a deliberate change of
 * behaviour may update it.
 */

const NAMES = [
  '+5 Dexterity Vest',
  'Aged Brie',
  'Backstage passes to a TAFKAL80ETC concert',
  'Sulfuras, Hand of Ragnaros',
  'Conjured Mana Cake',
  // Nearly special names: the special names are matched exactly, so these are normal items.
  'aged brie',
  'Sulfuras',
  'Backstage passes to another concert',
];

// Both sides of each threshold: the sell-by date (0) and the Backstage passes steps (5 and 10).
const SELL_INS = [-1, 0, 1, 5, 6, 10, 11];

// Both sides of each bound (0 and 50), and 80 for Sulfuras.
const QUALITIES = [-1, 0, 1, 2, 3, 4, 5, 47, 48, 49, 50, 51, 80];

const pad = (value: number) => String(value).padStart(2);

describe('Gilded Rose combinations', () => {
  it.each(NAMES)('%s', (name) => {
    const lines: string[] = [];

    for (const sellIn of SELL_INS) {
      for (const quality of QUALITIES) {
        const [item] = new GildedRose([new Item(name, sellIn, quality)]).updateQuality();
        lines.push(
          `sellIn ${pad(sellIn)}, quality ${pad(quality)} -> sellIn ${pad(item.sellIn)}, quality ${pad(item.quality)}`
        );
      }
    }

    expect(lines.join('\n')).toMatchSnapshot();
  });
});
