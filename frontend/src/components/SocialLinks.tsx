import React from "react";

export const NEEPANK_SOCIAL_LINKS = [
  {
    id: "instagram",
    label: "Instagram",
    ariaLabel: "Follow Neepank on Instagram",
    href: "https://www.instagram.com/neepank_india/",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    ),
  },
  {
    id: "facebook",
    label: "Facebook",
    ariaLabel: "Follow Neepank on Facebook",
    href: "https://www.facebook.com/profile.php?id=61597686989262",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
      </svg>
    ),
  },
  {
    id: "youtube",
    label: "YouTube",
    ariaLabel: "Subscribe to Neepank on YouTube",
    href: "https://www.youtube.com/@Neepank-m9g",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    ariaLabel: "Follow Neepank on LinkedIn",
    href: "https://www.linkedin.com/company/neepank/",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
] as const;

interface SocialLinksProps {
  variant?: "chips" | "footer" | "audio-footer";
}

export const SocialLinks: React.FC<SocialLinksProps> = ({
  variant = "footer",
}) => {
  if (variant === "chips") {
    return (
      <div className="nk-social-links">
        {NEEPANK_SOCIAL_LINKS.map((item) => (
          <a
            key={item.id}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`nk-social-link nk-social-${item.id}`}
            aria-label={item.ariaLabel}
          >
            {item.icon}
            <span>{item.label}</span>
          </a>
        ))}
      </div>
    );
  }

  if (variant === "audio-footer") {
    return (
      <div className="audio-social-links" aria-label="Follow Neepank">
        {NEEPANK_SOCIAL_LINKS.map((item) => (
          <a
            key={item.id}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`audio-social-link audio-social-${item.id}`}
            aria-label={item.ariaLabel}
            title={item.label}
          >
            {item.icon}
          </a>
        ))}
      </div>
    );
  }

  return (
    <div className="nk-footer-social" aria-label="Follow Neepank on social media">
      <span className="nk-footer-social-label">Follow us:</span>
      <div className="nk-footer-social-icons">
        {NEEPANK_SOCIAL_LINKS.map((item) => (
          <a
            key={item.id}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`nk-footer-social-link nk-social-${item.id}`}
            aria-label={item.ariaLabel}
            title={item.label}
          >
            {item.icon}
          </a>
        ))}
      </div>
    </div>
  );
};
