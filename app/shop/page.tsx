import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import PageHead from "@/components/PageHead";
import ShopBrowser, { FilteredShop } from "@/components/ShopBrowser";
import { getAvailable } from "@/lib/square";

export const metadata: Metadata = {
  title: "Shop original paintings and hand-painted cards",
  description:
    "Shop one-of-one floral portrait paintings, paintings on paper and hand-painted cards by Brooklyn artist Grace Vieira. Ships within the US.",
  alternates: { canonical: "/shop" },
};

export const revalidate = 60;

export default async function Shop() {
  const pieces = await getAvailable();

  return (
    <>
      <PageHead
        wall="teal"
        eyebrow="Shop"
        title={<>Available <em>work</em></>}
        lead="Everything here is an original, painted by hand. There is only one of each."
      />

      <div className="wrap" style={{ paddingBottom: 96 }}>
        {pieces.length === 0 && (
          <p className="lead" style={{ padding: "64px 0" }}>Everything has found a home for now. Join the list to hear about the next release.</p>
        )}

        {/* The full shop is the fallback, so it's in the page before the filter loads. */}
        <Suspense fallback={<ShopBrowser pieces={pieces} />}>
          <FilteredShop pieces={pieces} />
        </Suspense>

        <p style={{ marginTop: 72, fontSize: 18 }}>
          Looking for a piece you saw before? <Link href="/past-work" className="link">See past work</Link>
        </p>
      </div>
    </>
  );
}
