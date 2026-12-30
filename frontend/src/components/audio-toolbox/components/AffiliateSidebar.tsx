"use client";

import { trackAffiliateClick } from "@/lib/analytics";
import {
  AFFILIATE_SECTION_COPY,
  type AffiliateArtType,
  type AffiliateProduct,
} from "../affiliateProducts";

function GearArtwork({ type }: { type: AffiliateArtType }) {
  if (type === "microphone") {
    return (
      <svg
        viewBox="0 0 88 88"
        width={68}
        height={68}
        className="affiliateSvgArt"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="affMicBody" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="45%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>
          <linearGradient id="affMicGrille" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#a89f91" />
            <stop offset="50%" stopColor="#d6cfc2" />
            <stop offset="100%" stopColor="#857d70" />
          </linearGradient>
        </defs>
        <rect x="28" y="10" width="32" height="38" rx="8" fill="url(#affMicGrille)" stroke="#57534e" strokeWidth="1.2" />
        <g stroke="#57534e" strokeWidth="0.8" opacity="0.45">
          <line x1="30" y1="16" x2="58" y2="16" />
          <line x1="29" y1="21" x2="59" y2="21" />
          <line x1="29" y1="26" x2="59" y2="26" />
          <line x1="29" y1="31" x2="59" y2="31" />
          <line x1="29" y1="36" x2="59" y2="36" />
          <line x1="30" y1="41" x2="58" y2="41" />
          <line x1="36" y1="11" x2="36" y2="47" />
          <line x1="44" y1="10" x2="44" y2="48" />
          <line x1="52" y1="11" x2="52" y2="47" />
        </g>
        <path d="M27 46h34l-3 21a4 4 0 0 1-4 3H34a4 4 0 0 1-4-3l-3-21z" fill="url(#affMicBody)" stroke="#475569" strokeWidth="1.2" />
        <polygon points="44,50 50,55 44,60 38,55" fill="#dc2626" />
        <circle cx="44" cy="55" r="1.6" fill="#fef2f2" />
        <rect x="37" y="70" width="14" height="9" rx="1.5" fill="#475569" />
      </svg>
    );
  }

  if (type === "interface") {
    return (
      <svg
        viewBox="0 0 88 88"
        width={72}
        height={72}
        className="affiliateSvgArt"
        aria-hidden="true"
      >
        <polygon points="10,42 44,24 78,40 44,64" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" strokeLinejoin="round" />
        <polygon points="10,42 44,64 44,72 10,50" fill="#0f172a" />
        <polygon points="44,64 78,40 78,48 44,72" fill="#334155" />
        <circle cx="30" cy="40" r="4.5" fill="#64748b" stroke="#0f172a" strokeWidth="1" />
        <circle cx="39" cy="35" r="4.5" fill="#64748b" stroke="#0f172a" strokeWidth="1" />
        <circle cx="57" cy="43" r="6" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.2" />
        <circle cx="57" cy="43" r="3" fill="#1e293b" />
        <rect x="44" y="42" width="3" height="2" rx="0.6" fill="#22c55e" />
        <rect x="47" y="44" width="3" height="2" rx="0.6" fill="#facc15" />
        <rect x="50" y="46" width="3" height="2" rx="0.6" fill="#ef4444" />
        <circle cx="24" cy="54" r="3" fill="#020617" stroke="#64748b" strokeWidth="0.9" />
        <circle cx="33" cy="60" r="3" fill="#020617" stroke="#64748b" strokeWidth="0.9" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 88 88"
      width={72}
      height={72}
      className="affiliateSvgArt"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="affScreenGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#090d16" />
          <stop offset="50%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#090d16" />
        </linearGradient>
      </defs>
      <rect x="14" y="18" width="60" height="40" rx="4" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
      <rect x="17" y="21" width="54" height="34" rx="2" fill="url(#affScreenGrad)" />
      <path d="M22 44c8-18 18 12 24-10s12 10 20-4" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
      <path d="M22 36c10 14 20-16 28 8s10-8 16-12" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <path d="M8 58h72l-2 4a2 2 0 0 1-2 1.5H12a2 2 0 0 1-2-1.5l-2-4z" fill="#334155" stroke="#0f172a" strokeWidth="1" />
      <rect x="38" y="58" width="12" height="2" rx="1" fill="#0f172a" opacity="0.6" />
    </svg>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width={15}
      height={15}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="7" y1="17" x2="17" y2="7" />
      <polyline points="8 7 17 7 17 16" />
    </svg>
  );
}

export function AffiliateSidebar({
  products,
}: {
  products: AffiliateProduct[];
}) {
  const visibleProducts = products.filter((p) => p.visible);
  if (!visibleProducts.length) return null;

  return (
    <aside
      className="rightRail affiliateRail"
      aria-label="Recommended studio gear (affiliate links)"
    >
      <section className="affiliatePanel">
        <div className="affiliateHeader">
          <span className="affiliateEyebrow">
            {AFFILIATE_SECTION_COPY.eyebrow}
          </span>
          <h2>{AFFILIATE_SECTION_COPY.heading}</h2>
          <p>{AFFILIATE_SECTION_COPY.description}</p>
        </div>

        <div className="affiliateBodyWrap">
          <div className="affiliateList">
            {visibleProducts.map((product) => {
              const isActive =
                product.enabled && Boolean(product.affiliateUrl.trim());
              return (
                <article key={product.id} className="affiliateCard">
                  <div className="affiliateCardTop">
                    <div className="affiliateThumb">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.imageAlt}
                          width={84}
                          height={84}
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <GearArtwork type={product.artType} />
                      )}
                    </div>
                    <div className="affiliateMeta">
                      <span className="affiliateCategory">
                        {product.category}
                      </span>
                      <h3>{product.name}</h3>
                      <p>{product.description}</p>
                    </div>
                  </div>
                  {isActive ? (
                    <a
                      href={product.affiliateUrl}
                      target="_blank"
                      rel="sponsored noopener noreferrer"
                      className="affiliateBtn"
                      onClick={() =>
                        trackAffiliateClick({
                          product_name: product.name,
                          product_category: product.category,
                          affiliate_url: product.affiliateUrl,
                        })
                      }
                    >
                      <span>View on Amazon</span>
                      <ArrowUpRightIcon />
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="affiliateBtn affiliateBtnDisabled"
                      disabled
                      aria-disabled="true"
                      title="Affiliate link pending verification"
                    >
                      <span>{product.disabledLabel || "View on Amazon"}</span>
                      <ArrowUpRightIcon />
                    </button>
                  )}
                </article>
              );
            })}
          </div>

          <p className="affiliateDisclosure">
            {AFFILIATE_SECTION_COPY.disclosure}
          </p>
        </div>
      </section>
    </aside>
  );
}
