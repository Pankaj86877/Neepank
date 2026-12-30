import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { cards, items, Icon } from "./catalog";
const groups: [string, number[]][] = [
  ["Audio tools", [9, 10, 3, 11, 12]],
  ["Convert", [0, 6]],
  ["Edit & enhance", [1, 7, 2, 4, 8]],
  ["Separate", [5]],
];
export function Sidebar({
  active,
  select,
  home,
  disabled,
}: {
  active: number;
  select: (i: number) => void;
  home: () => void;
  disabled: boolean;
}) {
  const [query, search] = useState(""),
    [open, toggle] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const matches = cards.filter(([i, title, , , description]) =>
    (title + " " + (description || items[i][2]))
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  function close() {
    dialog.current?.close();
    toggle(false);
    search("");
  }
  function pick(i: number) {
    close();
    if (i === -1) home();
    else select(i);
  }
  useEffect(() => {
    const m = matchMedia("(min-width: 1001px)");
    const handler = () => close();
    m.addEventListener("change", handler);
    return () => m.removeEventListener("change", handler);
  }, []);
  const menu = (
    <div className="menuContents">
      <div className="brand">
        <Link href="/">
          <img src="/audio-assets/logo.webp" alt="Neepank" width={120} height={27} />
        </Link>
        {open && (
          <button onClick={close} aria-label="Close tools">
            <Icon d="M5 5l14 14M19 5L5 19" />
          </button>
        )}
      </div>
      <div className="searchBox">
        <Icon d="M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15l6 6" />
        <input
          type="search"
          placeholder="Search tools"
          aria-label="Search tools"
          value={query}
          onChange={(e) => search(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && matches.length) pick(matches[0][0]);
            if (e.key === "Escape") search("");
          }}
        />
      </div>
      <button
        className="menuItem"
        aria-current={active === -1 ? "page" : undefined}
        onClick={() => pick(-1)}
      >
        <Icon d="M3 10l9-7 9 7v11h-6v-7H9v7H3z" />
        Dashboard
      </button>
      {groups.map(([label, ids]) => {
        const tools = ids.flatMap((id) => matches.filter(([i]) => i === id));
        return tools.length ? (
          <section key={label}>
            <h4>{label}</h4>
            {tools.map(([i, title, color, path, description]) => (
              <button
                key={i}
                data-tool={i}
                className={"menuItem" + (i === 6 ? " videoCard" : "")}
                aria-current={active === i ? "page" : undefined}
                title={description || items[i][2]}
                onClick={() => pick(i)}
                style={{ "--tone": color } as CSSProperties}
              >
                <Icon d={path || items[i][4]} />
                {title}
              </button>
            ))}
          </section>
        ) : null;
      })}
      {!matches.length && <p>No matching tools.</p>}
      <div className="private">
        <Icon d="M12 2l9 4v6q-1 7-9 10Q4 19 3 12V6zM8 12l3 3 5-6" />
        On-device processing
      </div>
    </div>
  );
  return (
    <>
      <aside id="toolMenu" aria-label="Audio functions" inert={disabled}>
        {!open && menu}
      </aside>
      <button
        disabled={disabled}
        className="menuTrigger"
        aria-label="Open tools"
        aria-expanded={open}
        onClick={() => {
          toggle(true);
          dialog.current?.showModal();
        }}
      >
        <Icon d="M3 6h18M3 12h18M3 18h18" />
        Tools
      </button>
      <dialog
        ref={dialog}
        id="drawer"
        aria-label="Audio tools"
        onCancel={close}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
      >
        {open && menu}
      </dialog>
    </>
  );
}
