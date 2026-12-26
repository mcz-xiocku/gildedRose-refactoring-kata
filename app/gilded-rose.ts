export class Item {
  name: string;
  sellIn: number;
  quality: number;

  constructor(name, sellIn, quality) {
    this.name = name;
    this.sellIn = sellIn;
    this.quality = quality;
  }
}

const AGED_BRIE = 'Aged Brie';
const BACKSTAGE_PASSES = 'Backstage passes to a TAFKAL80ETC concert';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const CONJURED_PREFIX = 'Conjured';

const MIN_QUALITY = 0;
const MAX_QUALITY = 50;

// Backstage passes: the highest sellIn at which the daily gain is 2, then 3.
const BACKSTAGE_GAIN_2_MAX_SELL_IN = 10;
const BACKSTAGE_GAIN_3_MAX_SELL_IN = 5;

type Category = 'normal' | 'conjured' | 'agedBrie' | 'backstagePasses' | 'sulfuras';

// The only place that knows how to recognise an item. Special names are matched exactly;
// a Conjured item is any item whose name starts with the prefix, which is case-sensitive.
function categoryOf(name: string): Category {
  if (name === AGED_BRIE) return 'agedBrie';
  if (name === BACKSTAGE_PASSES) return 'backstagePasses';
  if (name === SULFURAS) return 'sulfuras';
  if (name.startsWith(CONJURED_PREFIX)) return 'conjured';
  return 'normal';
}

// Every rule that changes sellIn reads it first, as it is at the start of the day, and
// decreases it last. Read that way, a sellIn of 0 means that the sell-by date has passed.
function sellByDateHasPassed(item: Item): boolean {
  return item.sellIn <= 0;
}

// A quality that is already above the maximum is left as it is, not brought back to it.
function increaseQualityUpToMax(item: Item, amount: number): void {
  if (item.quality < MAX_QUALITY) {
    item.quality = Math.min(MAX_QUALITY, item.quality + amount);
  }
}

// A quality that is already below the minimum is left as it is, not brought back to it.
function decreaseQualityDownToMin(item: Item, amount: number): void {
  if (item.quality > MIN_QUALITY) {
    item.quality = Math.max(MIN_QUALITY, item.quality - amount);
  }
}

function normalDailyLoss(item: Item): number {
  return sellByDateHasPassed(item) ? 2 : 1;
}

function updateNormalItem(item: Item): void {
  decreaseQualityDownToMin(item, normalDailyLoss(item));
  item.sellIn -= 1;
}

// Requirements: "Conjured" items degrade in Quality twice as fast as normal items.
function updateConjuredItem(item: Item): void {
  decreaseQualityDownToMin(item, 2 * normalDailyLoss(item));
  item.sellIn -= 1;
}

// Not in the requirements: the gain doubles once the date has passed.
// Legacy behaviour, kept on purpose.
function updateAgedBrie(item: Item): void {
  increaseQualityUpToMax(item, sellByDateHasPassed(item) ? 2 : 1);
  item.sellIn -= 1;
}

function updateBackstagePasses(item: Item): void {
  if (sellByDateHasPassed(item)) {
    item.quality = MIN_QUALITY;
  } else if (item.sellIn <= BACKSTAGE_GAIN_3_MAX_SELL_IN) {
    increaseQualityUpToMax(item, 3);
  } else if (item.sellIn <= BACKSTAGE_GAIN_2_MAX_SELL_IN) {
    increaseQualityUpToMax(item, 2);
  } else {
    increaseQualityUpToMax(item, 1);
  }
  item.sellIn -= 1;
}

function leaveUnchanged(): void {
  // Sulfuras never has to be sold and never changes.
}

// Record<Category, ...> makes the compiler reject a category that has no rule.
const UPDATE_BY_CATEGORY: Record<Category, (item: Item) => void> = {
  normal: updateNormalItem,
  conjured: updateConjuredItem,
  agedBrie: updateAgedBrie,
  backstagePasses: updateBackstagePasses,
  sulfuras: leaveUnchanged,
};

export class GildedRose {
  items: Array<Item>;

  constructor(items = [] as Array<Item>) {
    this.items = items;
  }

  updateQuality() {
    for (const item of this.items) {
      UPDATE_BY_CATEGORY[categoryOf(item.name)](item);
    }

    return this.items;
  }
}
