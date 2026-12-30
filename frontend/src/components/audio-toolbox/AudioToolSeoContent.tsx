import Link from "next/link";
import type { AudioToolSeoEntry } from "./audioToolSeoData";

export function AudioToolSeoContent({ data }: { data: AudioToolSeoEntry }) {
  return (
    <article
      className="audioSeoContent"
      aria-label={data.aboutHeading}
    >
      <section className="audioSeoCard">
        <h2>{data.aboutHeading}</h2>
        <p>{data.aboutBody}</p>
      </section>

      <section className="audioSeoCard" id={`${data.slug}-faq`}>
        <h2>FAQ</h2>
        <div className="audioSeoFaqList">
          {data.faqs.map((item) => (
            <details key={item.q} className="audioSeoFaqItem">
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <nav className="audioSeoLinksBar" aria-label="Related audio tools">
        <span>Related tools:</span>
        <div className="audioSeoPills">
          {data.related.map((tool) => (
            <Link key={tool.href} href={tool.href} className="audioSeoPill">
              {tool.label}
            </Link>
          ))}
        </div>
      </nav>
    </article>
  );
}
