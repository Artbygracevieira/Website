"use client";

import { usePathname, useSearchParams } from "next/navigation";
import ArtCard from "./ArtCard";
import { type Artwork, type Category, formatPrice } from "@/lib/artworks";
import s from "./ShopBrowser.module.css";

const filters: { key: Category; label: string }[] = [
  { key: "pets", label: "Pets" },
  { key: "plants", label: "Plants" },
  { key: "people", label: "People" },
  { key: "couples", label: "Couples" },
];

const matches = (a: Artwork, key: Category) =>
  a.category === key || (key === "people" && a.category === "couples");

/** Reads the filter from the address (/shop?show=pets), so a filtered view can be linked to. */
export function FilteredShop({ pieces }: { pieces: Artwork[] }) {
  const show = useSearchParams().get("show");
  return <ShopBrowser pieces={pieces} active={filters.find((f) => f.key === show)?.key} />;
}

export default function ShopBrowser({ pieces, active }: { pieces: Artwork[]; active?: Category }) {
  const path = usePathname();
  const shown = active ? pieces.filter((a) => matches(a, active)) : pieces;
  const paintings = shown.filter((a) => a.format === "canvas");
  const onPaper = shown.filter((a) => a.format === "paper");
  const cards = shown.filter((a) => a.format === "card");
  const cardPrice = cards.length ? Math.min(...cards.map((c) => c.price)) : null;
  const samePrice = cards.every((c) => c.price === cardPrice);
  const pick = (key?: Category) => window.history.replaceState(null, "", key ? `${path}?show=${key}` : path);

  const options = [
    { key: undefined, label: "All", count: pieces.length },
    ...filters.map((f) => ({ ...f, count: pieces.filter((a) => matches(a, f.key)).length })),
  ];

  return (
    <>
      {pieces.length > 0 && (
        <div className={s.bar} role="group" aria-label="Filter by subject">
          {options.map((o) => (
            <button key={o.label} type="button" className={s.filter} aria-pressed={active === o.key} onClick={() => pick(o.key)}>
              {o.label} <span className={s.count}>{o.count}</span>
            </button>
          ))}
        </div>
      )}
      <p className="sr-only" aria-live="polite">{shown.length} {shown.length === 1 ? "piece" : "pieces"} showing</p>

      {pieces.length > 0 && shown.length === 0 && (
        <p className="lead" style={{ padding: "64px 0" }}>Nothing here right now. These have all found homes.</p>
      )}

      {paintings.length > 0 && (
        <section id="paintings" className={s.section}>
          <div className={s.head}>
            <h2>Paintings</h2>
            <p>Acrylic on canvas, ready to hang.</p>
          </div>
          <div className="grid">{paintings.map((a, i) => <ArtCard key={a.slug} art={a} priority={i < 4} />)}</div>
        </section>
      )}

      {onPaper.length > 0 && (
        <section id="paper" className={s.section}>
          <div className={s.head}>
            <h2>Paintings <em>on paper</em></h2>
            <p>Originals painted on heavy paper, ready to frame.</p>
          </div>
          <div className="grid">{onPaper.map((a) => <ArtCard key={a.slug} art={a} />)}</div>
        </section>
      )}

      {cards.length > 0 && (
        <section id="cards" className={s.section}>
          <div className={s.head}>
            <h2>Cards{cardPrice ? <>, <em>{samePrice ? `${formatPrice(cardPrice)} each` : `from ${formatPrice(cardPrice)}`}</em></> : null}</h2>
            <p>Small originals, hand-painted on paper. Ready to frame or give as a gift.</p>
          </div>
          <div className="grid">{cards.map((a) => <ArtCard key={a.slug} art={a} />)}</div>
        </section>
      )}
    </>
  );
}
