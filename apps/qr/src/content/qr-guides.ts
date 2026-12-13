import type { QRType } from "@/types/qr";

export interface TroubleshootingEntry {
  question: string;
  answer: string;
}

export interface QrGuide {
  type: QRType;
  tagline: string;
  whatItIs: string;
  fields: string[];
  steps: string[];
  bestPractices: string[];
  troubleshooting: TroubleshootingEntry[];
}

/*
 * Copy rules for this file: describe only what the generator actually
 * supports, keep sentences plain, and avoid dash-joined clauses.
 */
export const QR_GUIDES: Record<QRType, QrGuide> = {
  url: {
    type: "url",
    tagline: "Opens a web page when scanned.",
    whatItIs:
      "The most common kind of QR code. It holds a web address, and the phone's camera offers to open it in the browser. No app is needed.",
    fields: ["The full URL, starting with https://"],
    steps: [
      "Pick Website as the type.",
      "Paste the full address, including https://.",
      "Change the colors or add a logo if you like.",
      "Download a PNG for screens or an SVG for print.",
    ],
    bestPractices: [
      "Paste the address rather than typing it. One wrong character and the code leads nowhere.",
      "The address is stored in the code itself and can't be changed after printing. If it might change, point the code at a page you control and update that page instead.",
      "Open the link in a browser once before you send anything to the printer.",
    ],
    troubleshooting: [
      {
        question: "The code won't scan",
        answer:
          "Usually it's contrast or margins. Dark code on a light background scans best, and the blank border around the code shouldn't be cropped away when you place it in a design.",
      },
      {
        question: "It scans, but the page is gone",
        answer:
          "The code can only ever open the address it was made with. Bring the page back at that address, or set up a redirect from it.",
      },
    ],
  },
  text: {
    type: "text",
    tagline: "Shows a short message on the phone's screen.",
    whatItIs:
      "Holds plain text. The phone simply displays it. There's no link to follow and nothing to install.",
    fields: ["The message"],
    steps: ["Pick Text as the type.", "Type your message.", "Style it if you want, then download."],
    bestPractices: [
      "Keep it short. More text means a denser pattern, which needs a bigger print to scan reliably.",
      "Works well for reference numbers, short instructions, or a note on a product.",
    ],
    troubleshooting: [
      {
        question: "The text comes out cut off or garbled",
        answer:
          "The message is probably too long for the size it was printed at. Shorten it or print the code larger.",
      },
    ],
  },
  wifi: {
    type: "wifi",
    tagline: "Lets guests join your Wi-Fi without typing the password.",
    whatItIs:
      "Holds your network name, password and security type. Phones show a \"Join network\" prompt when they scan it.",
    fields: ["Network name (SSID)", "Password", "Security type (WPA/WPA2, WEP or open)", "Whether the network is hidden"],
    steps: [
      "Pick Wi-Fi as the type.",
      "Enter the network name exactly as your router shows it. Capitals and spaces matter, including a space at the end if the name has one.",
      "Enter the password and choose the security type.",
      "Download and put it where guests will see it.",
    ],
    bestPractices: [
      "Copy the network name from your router's settings page instead of typing it. Some routers add a trailing space that's easy to miss.",
      "Use a guest network if you have one. Anyone who can see the code can read the password inside it.",
      "If you change the password, you'll need a new code.",
    ],
    troubleshooting: [
      {
        question: "The prompt appears but the phone won't connect",
        answer:
          "Something in the code doesn't match the router: the network name, the password or the security type. Check the name character by character. If your phone can make its own Wi-Fi QR code (Android: Settings, Wi-Fi, Share), scan that with a QR reader app and compare the text with ours.",
      },
      {
        question: "Nothing happens when I scan it",
        answer:
          "iPhones since iOS 11 and most Android phones since Android 10 handle Wi-Fi codes in the camera app. Older phones may need a separate scanner app.",
      },
    ],
  },
  vcard: {
    type: "vcard",
    tagline: "Saves your contact details to someone's phone.",
    whatItIs:
      "Holds a contact card (vCard). When scanned, the phone offers to add you to its contacts.",
    fields: ["First and last name", "Organization", "Phone", "Email", "Website"],
    steps: [
      "Pick Contact as the type.",
      "Fill in the fields you want to share. A name is enough to start.",
      "Download and add it to a business card, badge or email signature.",
    ],
    bestPractices: [
      "Only add what people actually need. Every field makes the pattern denser.",
      "Print it at least 2 cm (about 0.8 in) wide. Contact codes hold more data than a link.",
    ],
    troubleshooting: [
      {
        question: "It shows text instead of offering to save the contact",
        answer:
          "Some third-party scanner apps don't recognize contact cards. The phone's built-in camera app does.",
      },
    ],
  },
  email: {
    type: "email",
    tagline: "Opens a ready-to-send email.",
    whatItIs:
      "Holds an email address, plus an optional subject and message. Scanning opens the phone's mail app with everything filled in.",
    fields: ["Recipient address", "Subject (optional)", "Message (optional)"],
    steps: ["Pick Email as the type.", "Enter the address, and a subject or message if you want.", "Download."],
    bestPractices: [
      "A fixed subject line like \"RSVP\" or \"Order question\" makes replies easier to sort.",
      "The email isn't sent automatically. The person still has to press send.",
    ],
    troubleshooting: [
      {
        question: "No mail app opens",
        answer: "The phone doesn't have a default mail app set up. That's a phone setting, not a problem with the code.",
      },
    ],
  },
  phone: {
    type: "phone",
    tagline: "Calls a number when scanned.",
    whatItIs: "Holds a phone number. The phone offers to call it.",
    fields: ["Phone number, with country code"],
    steps: ["Pick Phone as the type.", "Enter the number starting with + and the country code, for example +44.", "Download."],
    bestPractices: [
      "Always include the country code, so the number works for visitors and people on other networks.",
      "Spaces and dashes are fine. They're removed automatically.",
    ],
    troubleshooting: [
      {
        question: "The call doesn't go through",
        answer: "Check the country code. Without it, the number is dialed as a local call.",
      },
    ],
  },
  sms: {
    type: "sms",
    tagline: "Opens a text message, ready to send.",
    whatItIs: "Holds a phone number and an optional message. Scanning opens the messaging app with both filled in.",
    fields: ["Phone number", "Message (optional)"],
    steps: ["Pick SMS as the type.", "Enter the number, and a message if you want.", "Download."],
    bestPractices: [
      "Handy for keyword sign-ups like \"Text JOIN to subscribe\".",
      "Nothing is sent until the person presses send.",
    ],
    troubleshooting: [
      {
        question: "The message box opens empty",
        answer: "A few Android messaging apps ignore the pre-filled message. The number still comes through.",
      },
    ],
  },
  whatsapp: {
    type: "whatsapp",
    tagline: "Opens a WhatsApp chat with you.",
    whatItIs:
      "Holds a WhatsApp link (wa.me) with your number and an optional first message. Scanning opens a chat with you.",
    fields: ["WhatsApp number, with country code", "First message (optional)"],
    steps: ["Pick WhatsApp as the type.", "Enter your number with the country code.", "Add a starter message if you want, then download."],
    bestPractices: [
      "Type the number however you like. The +, spaces and dashes are stripped for you, as WhatsApp requires.",
      "Leave out the 0 that some countries put in front of local numbers. For example, +44 7700 900123, not +44 07700 900123.",
    ],
    troubleshooting: [
      {
        question: "WhatsApp says the phone number is invalid",
        answer: "Usually there's an extra 0 after the country code, or the country code is missing.",
      },
      {
        question: "It opens a web page instead of the app",
        answer: "WhatsApp isn't installed on that phone. The page offers to download it.",
      },
    ],
  },
  location: {
    type: "location",
    tagline: "Opens a spot on the map.",
    whatItIs:
      "Holds a pair of map coordinates (a geo: link). Supported phones open their maps app at that point.",
    fields: ["Latitude", "Longitude"],
    steps: [
      "Find the place in Google Maps, right-click (or long-press) it, and copy the coordinates.",
      "Pick Location as the type and paste the two numbers.",
      "Download.",
    ],
    bestPractices: [
      "Coordinates are exact. They work even where an address is vague, like a park entrance or a loading dock.",
      "Support varies by phone. If many of your visitors use iPhones, a Website code with a Google Maps link is the safer choice.",
    ],
    troubleshooting: [
      {
        question: "Scanning shows the numbers but doesn't open a map",
        answer:
          "That phone's camera doesn't handle geo: links. Use a Website code with a maps link instead.",
      },
    ],
  },
};

export const QR_GUIDE_LIST: QrGuide[] = Object.values(QR_GUIDES);
