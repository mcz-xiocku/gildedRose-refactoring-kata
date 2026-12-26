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

const MIN_QUALITY = 0;
const MAX_QUALITY = 50;

// Backstage passes: the highest sellIn at which the daily gain is 2, then 3.
const BACKSTAGE_GAIN_2_MAX_SELL_IN = 10;
const BACKSTAGE_GAIN_3_MAX_SELL_IN = 5;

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

function updateNormalItem(item: Item): void {
  decreaseQualityDownToMin(item, sellByDateHasPassed(item) ? 2 : 1);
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

export class GildedRose {
  items: Array<Item>;

  constructor(items = [] as Array<Item>) {
    this.items = items;
  }

  updateQuality() {
    for (const item of this.items) {
      if (item.name == 'Aged Brie') {
        updateAgedBrie(item);
      } else if (item.name == 'Backstage passes to a TAFKAL80ETC concert') {
        updateBackstagePasses(item);
      } else if (item.name == 'Sulfuras, Hand of Ragnaros') {
        // Sulfuras never changes.
      } else {
        updateNormalItem(item);
      }
    }

    return this.items;
  }
}
