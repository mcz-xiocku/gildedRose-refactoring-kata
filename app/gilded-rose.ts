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

function updateNormalItem(item: Item): void {
  if (item.quality > 0) {
    item.quality = item.quality - 1
  }
  item.sellIn = item.sellIn - 1;
  if (item.sellIn < 0) {
    if (item.quality > 0) {
      item.quality = item.quality - 1
    }
  }
}

function updateAgedBrie(item: Item): void {
  if (item.quality < 50) {
    item.quality = item.quality + 1
  }
  item.sellIn = item.sellIn - 1;
  if (item.sellIn < 0) {
    if (item.quality < 50) {
      item.quality = item.quality + 1
    }
  }
}

function updateBackstagePasses(item: Item): void {
  if (item.quality < 50) {
    item.quality = item.quality + 1
    if (item.sellIn < 11) {
      if (item.quality < 50) {
        item.quality = item.quality + 1
      }
    }
    if (item.sellIn < 6) {
      if (item.quality < 50) {
        item.quality = item.quality + 1
      }
    }
  }
  item.sellIn = item.sellIn - 1;
  if (item.sellIn < 0) {
    item.quality = item.quality - item.quality
  }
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
