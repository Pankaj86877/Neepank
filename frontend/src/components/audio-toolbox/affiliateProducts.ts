export type AffiliateArtType = "microphone" | "interface" | "laptop";

export interface AffiliateProduct {
  id: string;
  name: string;
  category: string;
  description: string;
  /** Authorized Amazon Associates URL. Leave empty or set enabled: false to keep button disabled. */
  affiliateUrl: string;
  /** Whether the outbound affiliate button is verified and enabled. */
  enabled: boolean;
  /** Optional status note shown when button is disabled. */
  disabledLabel?: string;
  /** Optional authorized Amazon Associates image URL. Uses studio SVG artwork when omitted. */
  imageUrl?: string;
  imageAlt: string;
  artType: AffiliateArtType;
  visible: boolean;
}

export const AFFILIATE_SECTION_COPY = {
  eyebrow: "STUDIO GEAR",
  heading:
    "Neepank Team Recommendations — Build your professional audio setup",
  description:
    "Studio essentials for recording, mixing and producing professional-sounding audio.",
  disclosure:
    "Affiliate disclosure: As an Amazon Associate I earn from qualifying purchases.",
};

export const AUDIO_AFFILIATE_PRODUCTS: AffiliateProduct[] = [
  {
    id: "neumann-tlm-102",
    name: "Neumann TLM 102",
    category: "Studio Condenser Microphone",
    description: "Capture detailed vocals and voiceovers.",
    affiliateUrl: "https://link.amazon/B00KoiSZj",
    enabled: true,
    imageUrl: "/audio-assets/affiliate/neumann-tlm-102.webp",
    imageAlt: "Neumann TLM 102 Studio Condenser Microphone",
    artType: "microphone",
    visible: true,
  },
  {
    id: "ssl-2-mkii",
    name: "Solid State Logic SSL 2 MKII",
    category: "USB Audio Interface",
    description: "Connect your microphone and instruments.",
    // Verified: redirects to Solid State Logic SSL 2 MKII (dp/B0DJCK64XX, tag=neepanktools-21).
    affiliateUrl: "https://link.amazon/B010wDh1v",
    enabled: true,
    imageUrl: "/audio-assets/affiliate/ssl-2-mkii.webp",
    imageAlt: "Solid State Logic SSL 2 MKII USB Audio Interface",
    artType: "interface",
    visible: true,
  },
  {
    id: "macbook-pro-m4",
    name: "Apple MacBook Pro",
    category: "Music Production Laptop",
    description: "Record, edit and mix wherever you work.",
    // Verified: redirects to Apple MacBook Pro 14.2-inch (dp/B0HPGL1Z9H, tag=neepanktools-21).
    affiliateUrl: "https://link.amazon/B07Bc6lwn",
    enabled: true,
    imageUrl: "/audio-assets/affiliate/macbook-pro-m4.webp",
    imageAlt: "Apple MacBook Pro Music Production Laptop",
    artType: "laptop",
    visible: true,
  },
];
