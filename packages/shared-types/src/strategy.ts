import type { Category } from './enums.js';

export interface StrategyModule {
  id: string;
  title: string;
  body: string;
  /** null = applies to every workspace regardless of category. */
  category: Category | null;
}

/**
 * Static advice content — not a user-editable CMS. Category-specific
 * modules come first (most relevant to the workspace), general ones after.
 * Extending this list is just adding an entry; no migration needed since
 * nothing here is per-workspace state.
 */
export const STRATEGY_MODULES: StrategyModule[] = [
  // General — applies to every MTO business regardless of category.
  {
    id: 'general-deposit',
    title: 'Always ask for a deposit on custom orders',
    body: 'A deposit protects you against no-shows and cancellations, and it signals the customer is actually committed. Even a small down payment changes behavior.',
    category: null,
  },
  {
    id: 'general-buffer',
    title: 'Set deadlines with buffer, not exact dates',
    body: "Made-to-order work runs into snags — suppliers, weather, your own backlog. When negotiating, quote a due date 2–3 days earlier internally than what you tell the customer.",
    category: null,
  },
  {
    id: 'general-write-it-down',
    title: 'Write it down, even for regulars',
    body: "Chat threads get buried fast. Log the order the moment terms are agreed, not after you start production — memory of a verbal deal fades and disputes get expensive.",
    category: null,
  },
  {
    id: 'general-photo-handoff',
    title: 'Photograph before handoff',
    body: "A photo at pickup or delivery protects both sides if there's ever a dispute about condition or completeness later.",
    category: null,
  },

  // Crafts & Souvenirs
  {
    id: 'crafts-bulk-pricing',
    title: 'Price bulk orders per piece, not per hour',
    body: 'Giveaway orders for weddings and events are often 100+ pieces. Quote a flat per-piece rate that already accounts for setup time, so quantity discounts don’t quietly eat your margin.',
    category: 'CRAFTS_SOUVENIRS',
  },
  {
    id: 'crafts-sample-approval',
    title: 'Show one finished sample before mass production',
    body: 'For personalized items — names, colors, custom text — get written buyer approval on a single sample piece before running the full batch. It’s much cheaper than a redo.',
    category: 'CRAFTS_SOUVENIRS',
  },
  {
    id: 'crafts-packaging-cost',
    title: 'Bundle packaging costs into your price',
    body: 'Boxes, ribbons, and tags for giveaways add up fast. Price them in upfront instead of treating them as a surprise add-on the customer didn’t expect.',
    category: 'CRAFTS_SOUVENIRS',
  },

  // Food & Baked Goods
  {
    id: 'food-confirm-spec',
    title: 'Confirm flavor and size in writing before baking',
    body: 'Verbal "chocolate cake" means different things to different customers. Get the spec confirmed on the order record, not from memory of a chat.',
    category: 'FOOD_BAKED_GOODS',
  },
  {
    id: 'food-design-pricing',
    title: 'Charge for design complexity, not just size',
    body: 'A plain 8-inch cake and a fully sculpted 8-inch cake take very different time. Price the design work, not just the diameter.',
    category: 'FOOD_BAKED_GOODS',
  },
  {
    id: 'food-pickup-cutoff',
    title: 'Set a hard pickup cutoff time',
    body: "Decide — and hold to — a latest pickup time per order so unclaimed items don't spoil or tie up your fridge space.",
    category: 'FOOD_BAKED_GOODS',
  },

  // Tailoring & Apparel
  {
    id: 'tailoring-measure-yourself',
    title: 'Take measurements yourself when possible',
    body: 'Customer-submitted measurements are the #1 source of alteration disputes. Measure in person, or over a clear guided video call, whenever you can.',
    category: 'TAILORING_APPAREL',
  },
  {
    id: 'tailoring-quote-alterations',
    title: 'Quote alterations separately from the garment',
    body: 'Bundled pricing hides how much rework actually costs you. Itemize it so repeat fittings don’t quietly erase your margin.',
    category: 'TAILORING_APPAREL',
  },
  {
    id: 'tailoring-no-cut-unsigned',
    title: 'Never cut fabric without a signed-off design',
    body: 'Once fabric is cut, there’s no undo. Get explicit confirmation on style and fabric choice before you touch the scissors.',
    category: 'TAILORING_APPAREL',
  },

  // Furniture & Woodworking
  {
    id: 'furniture-quote-delivery-separately',
    title: 'Quote delivery and assembly separately from the build',
    body: "Moving a heavy piece across town costs real money. Don't fold it into the item price, where it becomes invisible and hard to adjust later.",
    category: 'FURNITURE_WOODWORKING',
  },
  {
    id: 'furniture-deposit-materials',
    title: 'Get 50% down before sourcing materials',
    body: 'Lumber and hardware are usually your biggest upfront cost. A partial deposit protects you if the customer backs out after you’ve already bought materials.',
    category: 'FURNITURE_WOODWORKING',
  },
  {
    id: 'furniture-progress-photos',
    title: 'Photograph joinery and structure mid-build',
    body: 'For custom pieces, progress photos build customer trust and double as portfolio material for your next quote.',
    category: 'FURNITURE_WOODWORKING',
  },

  // Signage & Printing
  {
    id: 'signage-lock-file',
    title: 'Lock the final file before printing',
    body: 'Track file-revision approval explicitly. Printing an unapproved design is the single most common costly mistake in signage work.',
    category: 'SIGNAGE_PRINTING',
  },
  {
    id: 'signage-rush-pricing',
    title: 'Price rush jobs differently from standard turnaround',
    body: "Same-day or next-day printing has real cost — overtime, rush shipping on materials. Don't quote it the same as your normal week-long turnaround.",
    category: 'SIGNAGE_PRINTING',
  },
  {
    id: 'signage-site-conditions',
    title: 'Confirm install site conditions before quoting',
    body: 'Outdoor signage pricing depends on mounting surface, height, and weather exposure. Ask before you commit a price, not after.',
    category: 'SIGNAGE_PRINTING',
  },

  // Repair & Contracting
  {
    id: 'repair-diagnose-first',
    title: 'Diagnose before you quote a fixed price',
    body: 'An unseen issue can blow up your margin. Where possible, quote a diagnostic fee first, then a firm repair price after inspection.',
    category: 'REPAIR_CONTRACTING',
  },
  {
    id: 'repair-document-condition',
    title: 'Document the pre-repair condition',
    body: "A photo or video of the item's state before you touch it protects you from “you broke this” disputes later.",
    category: 'REPAIR_CONTRACTING',
  },
  {
    id: 'repair-separate-parts-labor',
    title: 'Separate parts cost from labor in your quote',
    body: 'Customers trust itemized quotes more, and it protects you if parts prices shift between the quote and the actual job.',
    category: 'REPAIR_CONTRACTING',
  },

  // Catering & Events
  {
    id: 'catering-confirm-headcount',
    title: 'Confirm final headcount 3–5 days out, not day-of',
    body: 'Food quantity and cost scale directly with guest count. Lock it in early enough that you can still adjust sourcing.',
    category: 'CATERING_EVENTS',
  },
  {
    id: 'catering-separate-fixed-costs',
    title: 'Price per-head, then add fixed event costs separately',
    body: "Delivery, equipment rental, and service staff are fixed regardless of headcount. Don't bury them in a per-head number — it gets confusing to explain later.",
    category: 'CATERING_EVENTS',
  },
  {
    id: 'catering-signed-menu',
    title: 'Always get a signed final menu',
    body: 'Verbal menu changes during planning are the top source of event-day disputes. The order record should reflect the final agreed menu, not the first draft.',
    category: 'CATERING_EVENTS',
  },

  // Jewelry & Accessories
  {
    id: 'jewelry-insure-transit',
    title: 'Insure high-value materials in transit',
    body: 'Gold, silver, or gemstone pieces carry real loss risk during delivery. Factor shipping insurance into your price for higher-ticket items.',
    category: 'JEWELRY_ACCESSORIES',
  },
  {
    id: 'jewelry-confirm-text',
    title: 'Get engraving text confirmed in writing',
    body: 'A single typo on a personalized piece means remaking it at your own cost. Require exact text confirmation before production starts.',
    category: 'JEWELRY_ACCESSORIES',
  },
  {
    id: 'jewelry-photo-angles',
    title: 'Photograph the piece from multiple angles before handoff',
    body: 'This protects you against disputes over stone count, finish, or condition after the sale.',
    category: 'JEWELRY_ACCESSORIES',
  },
];

export function getStrategyModulesForCategory(category: Category): StrategyModule[] {
  const categorySpecific = STRATEGY_MODULES.filter((m) => m.category === category);
  const general = STRATEGY_MODULES.filter((m) => m.category === null);
  return [...categorySpecific, ...general];
}
