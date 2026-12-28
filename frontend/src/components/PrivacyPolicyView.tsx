"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

export const PrivacyPolicyView: React.FC = () => {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("neepank-theme");
      if (saved === "dark" || saved === "light") {
        document.documentElement.setAttribute("data-theme", saved);
        queueMicrotask(() => setTheme(saved));
        return;
      }
    } catch {}

    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      document.documentElement.setAttribute("data-theme", "dark");
      queueMicrotask(() => setTheme("dark"));
    } else {
      document.documentElement.setAttribute("data-theme", "light");
      queueMicrotask(() => setTheme("light"));
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("neepank-theme", next);
    } catch {}
  };

  return (
    <div className="nk-landing" data-theme={theme} id="top">
      <header className="nk-header" role="banner">
        <div className="nk-container">
          <div className="nk-nav-inner">
            <Link href="/" className="nk-brand" aria-label="Neepank Toolbox Home">
              <img
                src="/landing/assets/neepank-logo.png"
                alt="Neepank Toolbox"
                className="nk-brand-logo-img"
              />
            </Link>

            <nav className="nk-nav-links" aria-label="Main Navigation">
              <Link href="/#popular-tools" className="nk-nav-link">
                Popular
              </Link>
              <Link href="/#tools" className="nk-nav-link">
                All Tools
              </Link>
              <Link href="/#how-it-works" className="nk-nav-link">
                How it works
              </Link>
              <Link href="/#faq" className="nk-nav-link">
                FAQ
              </Link>

              <button
                type="button"
                className="nk-theme-toggle nk-nav-theme-btn"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              >
                <svg
                  className="nk-theme-svg nk-theme-sun"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
                <svg
                  className="nk-theme-svg nk-theme-moon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="nk-legal-main">
        <div className="nk-container">
          <div className="nk-legal-card">
            <div className="nk-legal-top">
              <Link href="/" className="nk-legal-back">
                ← Back to Home
              </Link>
              <span className="nk-legal-updated">Last updated: December 28, 2026</span>
            </div>

            <h1 className="nk-legal-h1">Privacy Policy</h1>

            <section className="nk-legal-section">
              <h2>1. Introduction</h2>
              <p>
                Welcome to Neepank (<Link href="/">https://www.neepank.com/</Link>).
              </p>
              <p>
                At Neepank, we respect your privacy and believe your files should remain under your
                control. Our online tools are designed to help you convert, edit, resize, extract,
                and manage files directly through your web browser.
              </p>
              <p>
                Our primary approach is simple:{" "}
                <strong>Your files stay on your device, not on Neepank&apos;s file-storage servers.</strong>
              </p>
              <p>
                This Privacy Policy explains what information may be collected when you visit our
                website, how our tools work, and how we handle your information.
              </p>
              <p>By using Neepank, you agree to the practices described in this policy.</p>
            </section>

            <section className="nk-legal-section">
              <h2>2. Information We Collect</h2>
              <p>
                Neepank does not require users to create an account or register to use its tools.
              </p>
              <p>
                We may collect limited information to operate, maintain, and improve our website,
                including:
              </p>
              <ul>
                <li>
                  <strong>Technical information:</strong> Browser type, device information,
                  operating system, IP address, and basic connection details.
                </li>
                <li>
                  <strong>Usage information:</strong> Pages visited, tools accessed, time spent on
                  the website, and general interaction data.
                </li>
                <li>
                  <strong>Cookies and similar technologies:</strong> Information used to remember
                  preferences, understand website performance, and support advertising.
                </li>
                <li>
                  <strong>Information you provide:</strong> If you contact us, we may collect your
                  name, email address, and the information included in your message.
                </li>
              </ul>
              <p>
                We collect only the information reasonably needed to operate and improve our website
                and services.
              </p>
            </section>

            <section className="nk-legal-section">
              <h2>3. How Our Tools Handle Your Files</h2>
              <p>
                <strong>Your files remain on your device.</strong>
              </p>
              <p>
                Neepank is designed around browser-based processing. Most of our tools process files
                directly within your browser using your device&apos;s available resources.
              </p>
              <p>This means:</p>
              <ul>
                <li>Your uploaded files are not sent to Neepank for centralized file storage.</li>
                <li>We do not maintain a server-side library or history of your processed files.</li>
                <li>
                  We do not store copies of your original files or downloaded results on our own
                  file-storage servers.
                </li>
                <li>You can process your files and download the results directly through your browser.</li>
                <li>We do not use your files for advertising, profiling, or training purposes.</li>
              </ul>
              <p>
                Your files remain under your control throughout the process, subject to the technical
                operation of your browser and any specific third-party functionality used by a tool.
              </p>
              <p>
                <strong>An important note about P2P File Transfer:</strong> Our peer-to-peer file
                transfer feature is designed to transfer files directly between connected devices.
                Connection setup may involve supporting network services, and connection metadata may
                be processed to establish communication. This is different from Neepank storing your
                files.
              </p>
            </section>

            <section className="nk-legal-section">
              <h2>4. Cookies and Tracking Technologies</h2>
              <p>
                Neepank may use cookies and similar technologies to improve website functionality and
                understand how visitors use our services.
              </p>
              <p>These technologies may be used for:</p>
              <ul>
                <li>Remembering basic website preferences.</li>
                <li>Understanding website traffic and visitor behavior.</li>
                <li>Measuring website performance and improving user experience.</li>
                <li>Supporting advertising and measuring advertising performance.</li>
              </ul>
              <p>
                You can manage or disable cookies through your browser settings. Some website
                features may not function as intended if certain cookies are disabled.
              </p>
              <p>Where required, we will request your consent before using non-essential cookies.</p>
            </section>

            <section className="nk-legal-section">
              <h2>5. Advertising and Third-Party Services</h2>
              <p>
                Neepank may use third-party services to support website operations, understand
                website traffic, and display advertisements.
              </p>
              <p>These services may include:</p>
              <p>
                <strong>Google Analytics:</strong> May be used to understand website traffic, visitor
                interactions, and overall website performance.
              </p>
              <p>
                <strong>Google AdSense:</strong> May be used to display advertisements on our
                website. Google and its advertising partners may use cookies or similar technologies
                to show relevant advertisements based on website visits and other permitted signals.
              </p>
              <p>
                <strong>Website hosting and infrastructure:</strong> May process technical
                information, such as IP addresses and server access logs, to keep the website
                available and secure.
              </p>
              <p>
                These third-party providers operate under their own privacy policies and terms.
                Neepank does not control how independent third parties process information under
                their respective policies.
              </p>
              <p>
                Users can learn more about Google&apos;s advertising practices through Google&apos;s{" "}
                <a
                  href="https://policies.google.com/technologies/ads"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Advertising Privacy and Terms
                </a>
                .
              </p>
            </section>

            <section className="nk-legal-section">
              <h2>6. Data Security and Retention</h2>
              <p>We take reasonable steps to maintain the security and reliability of our website.</p>
              <p>
                Since our tools are primarily designed for browser-based processing, Neepank does not
                maintain centralized storage of users&apos; processed files.
              </p>
              <p>
                However, certain technical information, website logs, cookie data, analytics
                information, or contact messages may be retained by us or our service providers for
                as long as reasonably necessary for website operations, security, analytics, support,
                and legal requirements.
              </p>
              <p>
                No website or internet service can guarantee absolute security. We encourage users to
                keep their devices and browsers updated and avoid using public or untrusted devices
                for sensitive documents.
              </p>
            </section>

            <section className="nk-legal-section">
              <h2>7. External Links and Third-Party Services</h2>
              <p>
                Our website may contain links to external websites, tools, or services. These
                websites are independently operated and have their own privacy policies.
              </p>
              <p>
                Neepank is not responsible for the privacy practices, content, or security of
                external websites. We recommend reviewing their privacy policies before sharing any
                personal information.
              </p>
            </section>

            <section className="nk-legal-section">
              <h2>8. Your Privacy Rights</h2>
              <p>
                You have the right to understand how your personal information is collected and used.
              </p>
              <p>
                Depending on applicable privacy laws, you may request access to, correction of, or
                deletion of personal information held by us.
              </p>
              <p>
                You may also withdraw consent where processing is based on consent, and manage
                cookies through your browser or available website privacy controls.
              </p>
              <p>
                To submit a privacy-related request, please contact us using the details provided
                below.
              </p>
            </section>

            <section className="nk-legal-section">
              <h2>9. Changes to This Privacy Policy</h2>
              <p>
                We may update this Privacy Policy from time to time to reflect changes in our
                website, tools, third-party services, or applicable requirements.
              </p>
              <p>
                Any updates will be published on this page along with the revised date. We encourage
                visitors to review this page periodically.
              </p>
            </section>

            <section className="nk-legal-section">
              <h2>Contact Us</h2>
              <p>
                If you have any questions, concerns, or requests regarding this Privacy Policy, please
                contact us:
              </p>
              <p>
                <strong>Website:</strong> <Link href="/">https://www.neepank.com/</Link>
                <br />
                <strong>Email:</strong>{" "}
                <a href="mailto:neepanktool@gmail.com">neepanktool@gmail.com</a>
              </p>
              <p>We will make reasonable efforts to respond to privacy-related enquiries.</p>
            </section>
          </div>
        </div>
      </main>

      <footer className="nk-footer" role="contentinfo">
        <div className="nk-container">
          <div className="nk-footer-inner">
            <div className="nk-footer-brand">
              <img
                src="/landing/assets/neepank-logo.png"
                alt="Neepank Toolbox"
                className="nk-footer-logo-img"
                width={120}
                height={26}
              />
            </div>
            <p className="nk-footer-line">
              Built for students, professionals, designers and developers.
            </p>
            <div className="nk-footer-links">
              <Link href="/privacy-policy" className="nk-footer-link">
                Privacy Policy
              </Link>
              <a href="#top" className="nk-back-top" aria-label="Back to top">
                <span>Back to top</span>
                <span aria-hidden="true">↑</span>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
