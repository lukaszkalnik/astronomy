import type { PrivacyCatalog } from "./index.ts";

/** Privacy policy (task 0017) – English translation; the German version is binding. */
export default {
  title: "Privacy policy – Everyday Astronomy Page",
  description:
    "What data a visit to this website involves: no cookies, no tracking; only the web host GitHub logs IP addresses.",
  heading: "Privacy policy",
  lede: "In short: this website collects no data about you. There are no cookies, no tracking and no advertising. Only the web host, GitHub, logs your IP address, as every server does.",
  languagesLabel: "This policy in other languages",
  bindingNote:
    "The German version is the binding one; the translations are meant to help you understand it.",

  controllerHeading: "Who is responsible?",
  controllerText:
    "The person responsible for this website under the General Data Protection Regulation (GDPR) is",
  emailLabel: "E-mail:",

  summaryHeading: "What this website does not do",
  summaryNoCookies: "It sets no cookies.",
  summaryNoTracking: "It uses no tracking, no statistics tools and no advertising.",
  summaryNoAccounts: "There are no accounts, no forms and no comments.",
  summaryNoThirdParty:
    "It loads nothing from other servers – fonts and program code come from the same server as the page.",
  summaryLocal: "All calculations run in your browser; the results are not sent anywhere.",

  hostingHeading: "Hosting on GitHub Pages",
  hostingIntro:
    "The pages are hosted on GitHub Pages, a service of GitHub (GitHub, Inc., USA, and GitHub B.V., the Netherlands).",
  hostingDataTerm: "What data?",
  hostingDataText:
    "With every request the server receives what every browser sends along: your IP address, the address requested (including link details, see below), the date and time, and details of your browser and operating system. GitHub states that it logs and stores the IP address of every visitor.",
  hostingPurposeTerm: "What for?",
  hostingPurposeText:
    "To deliver the pages and to run the service securely – according to GitHub, the IP addresses are stored for security purposes.",
  hostingBasisTerm: "Legal basis",
  hostingBasisText:
    "Art. 6 (1) (f) GDPR – my legitimate interest in offering the website securely and reliably.",
  hostingDurationTerm: "For how long?",
  hostingDurationText:
    "GitHub gives no fixed storage period for these logs. I have no access to them myself and cannot switch them off.",
  hostingTransferTerm: "Transfer to the USA",
  hostingTransferText:
    "GitHub, Inc. is based in the USA and is certified under the EU-U.S. Data Privacy Framework. For certified companies, the European Commission has found an adequate level of data protection (adequacy decision of 10 July 2023, Art. 45 GDPR).",
  hostingLink: "GitHub’s privacy statement",

  storageHeading: "The place saved on your device",
  storageWhatTerm: "What?",
  storageWhatText:
    "When you choose a place on the “Moon path” page or in the 3D model, your browser remembers its latitude and longitude in its local storage (localStorage, entry “site.location”).",
  storageWhyTerm: "What for?",
  storageWhyText: "So that the pages show your place again on your next visit.",
  storageSentTerm: "Is it sent anywhere?",
  storageSentText:
    "No. The entry stays on your device and is never sent to me or anyone else. A place you only open through a link is not saved.",
  storageBasisTerm: "Legal basis",
  storageBasisText:
    "§ 25 (2) no. 2 TDDDG (German Telecommunications Digital Services Data Protection Act) – saving it is strictly necessary for a function you explicitly use. No consent is needed for this.",
  storageDeleteTerm: "How do I delete it?",
  storageDeleteText:
    "Delete this website’s site data in your browser (usually under “Cookies and site data”).",

  linksHeading: "Links for sharing",
  linksText:
    "The address bar and a copied link contain what is currently shown – such as the date, time, place and viewing direction. The page does not send these details anywhere.",
  linksShareText:
    "Whether you pass a link on is up to you. Anyone who opens it sees the details in it; GitHub then receives them like any address requested (see Hosting).",

  mailHeading: "If you write to me",
  mailText:
    "I use your e-mail address and your message only to reply to you (Art. 6 (1) (f) GDPR) and delete them once the matter is settled.",
  mailProviderText:
    "The mailbox is hosted by Gmail, a Google service; Google also processes the message itself.",

  externalHeading: "Links to other websites",
  externalText:
    "The “Source code on GitHub” link at the bottom of every page leads to github.com. Only when you click it do you go to GitHub; GitHub’s privacy statement applies there.",

  rightsHeading: "Your rights",
  rightsIntro: "Under the GDPR you have the right to",
  rightAccess: "access (Art. 15)",
  rightRectification: "rectification (Art. 16)",
  rightErasure: "erasure (Art. 17)",
  rightRestriction: "restriction of processing (Art. 18)",
  rightPortability: "data portability (Art. 20)",
  rightObjection: "object to processing (Art. 21)",
  rightsNote:
    "I do not store any data about you myself. The hosting logs are held by GitHub; requests about them are best sent to GitHub directly. You are still welcome to write to me, and I will help.",
  complaintText:
    "You can also lodge a complaint with a data protection supervisory authority (Art. 77 GDPR). The authority responsible for this website is",
  authorityName:
    "the Landesbeauftragte für Datenschutz und Informationsfreiheit Nordrhein-Westfalen (LDI NRW, the data protection authority of North Rhine-Westphalia)",
  authorityAddress: "Kavalleriestraße 2–4, 40213 Düsseldorf, Germany",
  authorityLink: "LDI NRW website (in German)",

  updated: "Last updated: 2 December 2026",
} satisfies PrivacyCatalog;
