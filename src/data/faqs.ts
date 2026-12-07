export interface Faq {
  q: string;
  a: string;
  category: "Rental" | "Payment" | "Collection & return" | "Equipment" | "Damage" | "Surf sessions";
}

/** ⚠️ Answers must be confirmed by the owner before launch. */
export const faqs: Faq[] = [
  {
    category: "Rental",
    q: "Do I need to book in advance?",
    a: "Walk-ins are welcome when boards are available, but sending an enquiry first is the best way to make sure your preferred board is ready — especially during the peak season (November to April).",
  },
  {
    category: "Rental",
    q: "Is my booking confirmed when I send the form?",
    a: "No. The form sends an enquiry. We check availability and reply on WhatsApp or email to confirm your board and the final price.",
  },
  {
    category: "Rental",
    q: "Which board should I choose?",
    a: "Beginners should start on an 8'0\" or 9'0\" softboard. If you can already catch and ride green waves, try the mid-length or longboard. Not sure? Choose “Help me choose” in the booking form and we'll recommend one.",
  },
  {
    category: "Payment",
    q: "How do I pay?",
    a: "Payment is made in person when you collect your board. We do not take online payments. Accepted payment methods will be confirmed by the owner (cash LKR is usually accepted).",
  },
  {
    category: "Payment",
    q: "Is there a deposit?",
    a: "A refundable deposit or ID may be requested for longer rentals. The exact policy will be confirmed when we reply to your enquiry.",
  },
  {
    category: "Collection & return",
    q: "Where do I collect the board?",
    a: "Boards are collected from our spot on Weligama Beach. You'll find directions on the contact page and we'll send a Google Maps pin when we confirm.",
  },
  {
    category: "Collection & return",
    q: "What happens if I return the board late?",
    a: "Please let us know on WhatsApp if you'd like more time. Late returns may be charged at the hourly rate (policy to be confirmed by the owner).",
  },
  {
    category: "Equipment",
    q: "What is included with the rental?",
    a: "Every board comes with a leash. Hard boards also include wax. Rash vests may be available on request.",
  },
  {
    category: "Damage",
    q: "What if I damage the board?",
    a: "Accidents happen. Small dings are assessed fairly on return; major damage or loss is charged according to our rental terms.",
  },
  {
    category: "Surf sessions",
    q: "Do you offer beach surf sessions for beginners?",
    a: "Yes — beginner-friendly beach sessions with a qualified coach can be requested from the Surf Sessions page (availability and pricing to be confirmed by the owner).",
  },
  {
    category: "Surf sessions",
    q: "When is the best time to surf in Weligama?",
    a: "The main season on the south coast runs from November to April with clean, offshore mornings. Weligama Bay has gentle waves most of the year, which makes it one of Sri Lanka's best places to learn.",
  },
];
