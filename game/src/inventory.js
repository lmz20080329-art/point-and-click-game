// The inventory: what Momo carries, what each thing is for, and the small rules
// for picking one up, putting it down and spending it on a hotspot.

/** Item definitions, by id. `blurb` is shown when the item is picked up. */
export const ITEM_DEFS = {
  key: { name: 'Brass Key', blurb: 'Warm from Momo’s pocket. It smells faintly of cinnamon.' },
  honey: { name: 'Honey Jar', blurb: 'Summer honey, thick as sunlight. The lid is sticky.' },
  firewood: { name: 'Firewood', blurb: 'Dry oak, split small. It will burn hot and quick.' },
  ember: { name: 'Ember', blurb: 'A live ember from the owl’s lantern. Warm — hold it gently.' },
};

/** A fresh inventory: Momo starts with the key and the honey, two objects in the strip. */
export function createInventory() {
  return { items: ['key', 'honey'], selected: null };
}

/** Toggle-select an item by its slot index; returns the newly selected id or null. */
export function toggleSelect(inventory, index) {
  const id = inventory.items[index];
  if (id === undefined) return null;
  inventory.selected = inventory.selected === id ? null : id;
  return inventory.selected;
}

/** Add an item if it is not already carried. */
export function giveItem(inventory, id) {
  if (!inventory.items.includes(id)) inventory.items.push(id);
}

/** Remove a carried item (and deselect it if it was selected). */
export function takeItem(inventory, id) {
  inventory.items = inventory.items.filter((item) => item !== id);
  if (inventory.selected === id) inventory.selected = null;
}
