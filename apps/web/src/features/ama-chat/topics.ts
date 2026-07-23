export interface TopicLeaf {
  id: string;
  label: string;
  answer: string;
}

export interface TopicCategory {
  id: string;
  label: string;
  topics: TopicLeaf[];
}

/**
 * Static reference content — two levels max (category -> topic), falling
 * open to free text for anything not covered here. There's no LLM wired up
 * (not part of the original tech stack); free text just shows a canned
 * fallback pointing to the Strategy tab or the owner's own team.
 */
export const TOPIC_TREE: TopicCategory[] = [
  {
    id: 'orders',
    label: 'Orders',
    topics: [
      {
        id: 'delete-order',
        label: "Why can't I delete this order?",
        answer:
          'Confirmed orders are never deleted — once an order moves past Negotiating, mark it Finished or Cancelled instead. Only Inquiry/Negotiating orders can be deleted, one at a time.',
      },
      {
        id: 'edit-history',
        label: 'Where can I see who changed what?',
        answer:
          "Every edit is logged automatically. Open any order's detail view and scroll to Edit History to see who changed what and when.",
      },
    ],
  },
  {
    id: 'payments',
    label: 'Payments',
    topics: [
      {
        id: 'down-payment-states',
        label: "What's the difference between N/A and No down payment?",
        answer:
          '"N/A" means you haven\'t decided yet — it\'s the default. "No down payment" is an explicit choice you made. They look different on purpose so you never mistake one for the other.',
      },
      {
        id: 'maya-link',
        label: 'How does the Maya payment link work?',
        answer:
          'From an order\'s detail page, tap "Get down payment link" or "Get balance link" to generate a Maya Checkout link. Copy it into your chat with the customer — once they pay, the order updates automatically.',
      },
    ],
  },
  {
    id: 'schedule',
    label: 'Schedule',
    topics: [
      {
        id: 'overbooking-risk',
        label: "What does 'overbooked' mean on the calendar?",
        answer:
          "A day is flagged overbooked when it crosses your capacity setting — too many orders, too many work-hours, or a date you blocked manually. It's a soft warning, not a hard limit.",
      },
      {
        id: 'blocked-dates',
        label: 'How do I block a date?',
        answer:
          "If your workspace uses the manual capacity model, open the Schedule tab, tap a day, then tap 'Block date'. Tap it again to unblock.",
      },
    ],
  },
];
