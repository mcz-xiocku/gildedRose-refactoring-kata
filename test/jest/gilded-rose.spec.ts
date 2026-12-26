import { Item, GildedRose } from '@/gilded-rose';

/**
 * Unit tests for `updateQuality`, one table per item family.
 *
 * Each row runs one day on a single item and reads:
 * (sellIn, quality) before -> (sellIn, quality) after.
 * Its label is the rule it checks, or the item name where the name is what varies.
 */

const NORMAL = 'Elixir of the Mongoose';
const AGED_BRIE = 'Aged Brie';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const BACKSTAGE = 'Backstage passes to a TAFKAL80ETC concert';
const CONJURED = 'Conjured Mana Cake';

type Row = [label: string, sellIn: number, quality: number, newSellIn: number, newQuality: number];
const TITLE = '%s: (%i, %i) -> (%i, %i)';

function afterOneDay(name: string, sellIn: number, quality: number): [number, number] {
  const [item] = new GildedRose([new Item(name, sellIn, quality)]).updateQuality();
  return [item.sellIn, item.quality];
}

describe('Gilded Rose', () => {
  describe('normal item', () => {
    it.each<Row>([
      ['loses 1 quality per day before the sell-by date', 5, 10, 4, 9],
      ['loses 1 quality per day before the sell-by date', 1, 10, 0, 9],
      ['loses 1 quality per day before the sell-by date', 5, 1, 4, 0],
      ['loses 2 quality per day once the sell-by date has passed', 0, 10, -1, 8],
      ['loses 2 quality per day once the sell-by date has passed', -1, 10, -2, 8],
      ['loses 2 quality per day once the sell-by date has passed', 0, 2, -1, 0],
      ['never has a negative quality', 5, 0, 4, 0],
      ['never has a negative quality', 0, 0, -1, 0],
      ['never has a negative quality', 0, 1, -1, 0],
    ])(TITLE, (_rule, sellIn, quality, newSellIn, newQuality) => {
      expect(afterOneDay(NORMAL, sellIn, quality)).toEqual([newSellIn, newQuality]);
    });
  });

  describe('Aged Brie', () => {
    it.each<Row>([
      ['gains 1 quality per day', 5, 10, 4, 11],
      ['gains 1 quality per day', 1, 10, 0, 11],
      ['never has a quality above 50', 5, 49, 4, 50],
      ['never has a quality above 50', 5, 50, 4, 50],
    ])(TITLE, (_rule, sellIn, quality, newSellIn, newQuality) => {
      expect(afterOneDay(AGED_BRIE, sellIn, quality)).toEqual([newSellIn, newQuality]);
    });
  });

  describe('Sulfuras', () => {
    it.each<Row>([
      ['never has to be sold and keeps its quality of 80', 5, 80, 5, 80],
      ['never has to be sold and keeps its quality of 80', 0, 80, 0, 80],
      ['never has to be sold and keeps its quality of 80', -1, 80, -1, 80],
    ])(TITLE, (_rule, sellIn, quality, newSellIn, newQuality) => {
      expect(afterOneDay(SULFURAS, sellIn, quality)).toEqual([newSellIn, newQuality]);
    });
  });

  describe('Backstage passes', () => {
    it.each<Row>([
      ['gain 1 quality per day when there are more than 10 days left', 15, 20, 14, 21],
      ['gain 1 quality per day when there are more than 10 days left', 11, 20, 10, 21],
      ['gain 2 quality per day when there are 10 days or less', 10, 20, 9, 22],
      ['gain 2 quality per day when there are 10 days or less', 6, 20, 5, 22],
      ['gain 3 quality per day when there are 5 days or less', 5, 20, 4, 23],
      ['gain 3 quality per day when there are 5 days or less', 1, 20, 0, 23],
      ['drop to quality 0 after the concert', 0, 20, -1, 0],
      ['drop to quality 0 after the concert', -1, 20, -2, 0],
      ['never have a quality above 50', 15, 49, 14, 50],
      ['never have a quality above 50', 15, 50, 14, 50],
      ['never have a quality above 50', 10, 48, 9, 50],
      ['never have a quality above 50', 10, 49, 9, 50],
      ['never have a quality above 50', 10, 50, 9, 50],
      ['never have a quality above 50', 5, 47, 4, 50],
      ['never have a quality above 50', 5, 48, 4, 50],
      ['never have a quality above 50', 5, 49, 4, 50],
      ['never have a quality above 50', 5, 50, 4, 50],
    ])(TITLE, (_rule, sellIn, quality, newSellIn, newQuality) => {
      expect(afterOneDay(BACKSTAGE, sellIn, quality)).toEqual([newSellIn, newQuality]);
    });
  });

  /**
   * "Conjured items degrade in Quality twice as fast as normal items":
   * the normal rule with both amounts doubled.
   */
  describe('Conjured item', () => {
    it.each<Row>([
      ['loses 2 quality per day before the sell-by date', 3, 6, 2, 4],
      ['loses 2 quality per day before the sell-by date', 1, 6, 0, 4],
      ['loses 2 quality per day before the sell-by date', 5, 2, 4, 0],
      ['loses 4 quality per day once the sell-by date has passed', 0, 6, -1, 2],
      ['loses 4 quality per day once the sell-by date has passed', -1, 6, -2, 2],
      ['loses 4 quality per day once the sell-by date has passed', 0, 4, -1, 0],
      ['never has a negative quality', 5, 1, 4, 0],
      ['never has a negative quality', 5, 0, 4, 0],
      ['never has a negative quality', 0, 3, -1, 0],
      ['never has a negative quality', 0, 1, -1, 0],
      ['never has a negative quality', 0, 0, -1, 0],
      ['is not clamped when its quality is outside 0..50', 5, -5, 4, -5],
      ['is not clamped when its quality is outside 0..50', 5, 60, 4, 58],
    ])(TITLE, (_rule, sellIn, quality, newSellIn, newQuality) => {
      expect(afterOneDay(CONJURED, sellIn, quality)).toEqual([newSellIn, newQuality]);
    });

    describe('is any item whose name starts with "Conjured"', () => {
      it.each<Row>([
        ['Conjured', 3, 6, 2, 4],
        ['ConjuredManaCake', 3, 6, 2, 4],
        // Special names are matched on the whole name: this is not an Aged Brie.
        ['Conjured Aged Brie', 3, 6, 2, 4],
      ])(TITLE, (name, sellIn, quality, newSellIn, newQuality) => {
        expect(afterOneDay(name, sellIn, quality)).toEqual([newSellIn, newQuality]);
      });
    });

    describe('the prefix is matched literally, so these are normal items', () => {
      it.each<Row>([
        ['conjured mana cake', 3, 6, 2, 5],
        ['Mana Cake, Conjured', 3, 6, 2, 5],
        [' Conjured Mana Cake', 3, 6, 2, 5],
      ])(TITLE, (name, sellIn, quality, newSellIn, newQuality) => {
        expect(afterOneDay(name, sellIn, quality)).toEqual([newSellIn, newQuality]);
      });
    });
  });

  /**
   * The requirements say nothing about the cases below. This is how the
   * original code behaves, and the refactoring keeps it that way.
   */
  describe('behaviour the requirements do not describe', () => {
    describe('Aged Brie gains 2 quality per day once the sell-by date has passed, up to 50', () => {
      it.each<Row>([
        [AGED_BRIE, 0, 10, -1, 12],
        [AGED_BRIE, -1, 10, -2, 12],
        [AGED_BRIE, 0, 48, -1, 50],
        [AGED_BRIE, 0, 49, -1, 50],
        [AGED_BRIE, 0, 50, -1, 50],
      ])(TITLE, (name, sellIn, quality, newSellIn, newQuality) => {
        expect(afterOneDay(name, sellIn, quality)).toEqual([newSellIn, newQuality]);
      });
    });

    describe('a quality outside 0..50 is not clamped', () => {
      it.each<Row>([
        [NORMAL, 5, -5, 4, -5],
        [NORMAL, 0, -5, -1, -5],
        [NORMAL, 5, 60, 4, 59],
        [NORMAL, 0, 60, -1, 58],
        [AGED_BRIE, 5, -5, 4, -4],
        [AGED_BRIE, 0, -5, -1, -3],
        [AGED_BRIE, 5, 60, 4, 60],
        [AGED_BRIE, 0, 60, -1, 60],
        [BACKSTAGE, 5, -5, 4, -2],
        [BACKSTAGE, 15, 60, 14, 60],
        [BACKSTAGE, 5, 60, 4, 60],
      ])(TITLE, (name, sellIn, quality, newSellIn, newQuality) => {
        expect(afterOneDay(name, sellIn, quality)).toEqual([newSellIn, newQuality]);
      });
    });

    describe('Backstage passes drop to quality 0 after the concert, whatever their quality', () => {
      it.each<Row>([
        [BACKSTAGE, 0, 60, -1, 0],
        [BACKSTAGE, 0, -5, -1, 0],
      ])(TITLE, (name, sellIn, quality, newSellIn, newQuality) => {
        expect(afterOneDay(name, sellIn, quality)).toEqual([newSellIn, newQuality]);
      });
    });

    describe('Sulfuras never changes, whatever its quality: it is not forced to 80', () => {
      it.each<Row>([
        [SULFURAS, 5, 10, 5, 10],
        [SULFURAS, -1, 10, -1, 10],
        [SULFURAS, 0, 49, 0, 49],
      ])(TITLE, (name, sellIn, quality, newSellIn, newQuality) => {
        expect(afterOneDay(name, sellIn, quality)).toEqual([newSellIn, newQuality]);
      });
    });

    describe('the special names are matched exactly, so these are normal items', () => {
      it.each<Row>([
        // For each special name: another case, a surrounding space, another wording.
        ['aged brie', 5, 10, 4, 9],
        [' Aged Brie', 5, 10, 4, 9],
        ['Aged Brie (vintage)', 5, 10, 4, 9],
        ['sulfuras, hand of ragnaros', 5, 10, 4, 9],
        ['Sulfuras, Hand of Ragnaros ', 5, 10, 4, 9],
        ['Sulfuras', 5, 10, 4, 9],
        ['backstage passes to a tafkal80etc concert', 5, 10, 4, 9],
        ['Backstage passes to a TAFKAL80ETC concert ', 5, 10, 4, 9],
        ['Backstage passes to another concert', 5, 10, 4, 9],
      ])(TITLE, (name, sellIn, quality, newSellIn, newQuality) => {
        expect(afterOneDay(name, sellIn, quality)).toEqual([newSellIn, newQuality]);
      });
    });

    describe('updateQuality', () => {
      it('updates every item in place and returns the same array', () => {
        const normal = new Item(NORMAL, 5, 10);
        const agedBrie = new Item(AGED_BRIE, 5, 10);
        const items = [normal, agedBrie];

        const result = new GildedRose(items).updateQuality();

        expect(result).toBe(items);
        expect(result[0]).toBe(normal);
        expect(result[1]).toBe(agedBrie);
        expect(items).toEqual([new Item(NORMAL, 4, 9), new Item(AGED_BRIE, 4, 11)]);
      });

      it('accepts an empty shop', () => {
        expect(new GildedRose([]).updateQuality()).toEqual([]);
        expect(new GildedRose().updateQuality()).toEqual([]);
      });
    });
  });
});
