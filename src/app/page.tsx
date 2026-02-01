"use client";

import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabaseClient";
import type { Listing } from "@/lib/types";

const categoryTiles = [
  { label: "Cars", href: "/browse?cat=cars", icon: "/icons/car.png" },
  { label: "Bikes", href: "/browse?cat=bikes", icon: "/icons/bike.png" },
  { label: "Cycles", href: "/browse?cat=cycles", icon: "/icons/cycle.png" },
  { label: "Mobiles", href: "/browse?cat=mobiles", icon: "/icons/mobile.png" },
  { label: "Furniture", href: "/browse?cat=furniture", icon: "/icons/furniture.png" },
  { label: "Clothes", href: "/browse?cat=clothes", icon: "/icons/clothes.png" },
  { label: "Rent House", href: "/properties", icon: "/icons/rent_house.png" },
  { label: "Farmer Fresh", href: "/farmers", icon: "/icons/farmer.png" },
];

export default function HomePage() {
  const [latest, setLatest] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from("listings")
      .select("*")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(8);

    setLatest((data as Listing[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
    const channel = supabase
      .channel("realtime-home-listings")
      .on("postgres_changes", { event: "*", schema: "public", table: "listings" }, () => load())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  return (
    <main style={{ fontFamily: "system-ui" }}>
      <Nav />

      <section style={{ maxWidth: 1150, margin: "0 auto", padding: "0 16px 22px" }}>
        <div style={{ borderRadius: 18, overflow: "hidden", border: "1px solid #e9e9e9" }}>
          {/* HERO */}
          <div style={hero}>
            <h1 style={{ margin: 0, fontSize: 46, lineHeight: 1.05 }}>Town Exchange Chitradurga</h1>
            <p style={{ margin: "10px 0 0", fontSize: 20, opacity: 0.95 }}>From Fort City to Your Home</p>

            <div style={{ marginTop: 16, display: "flex", gap: 10, flexWrap: "wrap" }}>
              <a href="/post/listing" style={ctaGold}>Post Your Ad</a>
              <a href="/browse" style={ctaWhite}>Browse Ads</a>
            </div>
          </div>

          <div style={{ padding: 16, background: "#fff" }}>
            {/* Category icons */}
            <div style={catGrid}>
              {categoryTiles.map((c) => (
                <a key={c.label} href={c.href} style={catTile}>
                  <img src={c.icon} alt={c.label} style={catIcon} />
                  <div style={{ fontWeight: 900, marginTop: 8 }}>{c.label}</div>
                </a>
              ))}
            </div>

            {/* Latest listings */}
            <div style={{ marginTop: 18, display: "flex", alignItems: "center" }}>
              <h2 style={{ margin: 0 }}>Latest Listings</h2>
              <a href="/browse" style={{ marginLeft: "auto", textDecoration: "none", fontWeight: 900 }}>
                View All →
              </a>
            </div>

            {loading ? (
              <p style={{ marginTop: 12 }}>Loading…</p>
            ) : (
              <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
                {latest.map((x) => {
                  const cover = x.image_urls?.[0] || ""; // ✅ NO dummy for listings
                  return (
                    <a key={x.id} href={`/listing/${x.id}`} style={tileCard}>
                      <div style={tileImgWrap}>
                        {cover ? <img src={cover} alt={x.title} style={tileImg} /> : <div style={noImg}>No Image</div>}
                      </div>

                      <div style={{ padding: 12 }}>
                        <div style={{ fontWeight: 900, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {x.title}
                        </div>
                        <div style={{ opacity: 0.75, marginTop: 6 }}>
                          {x.category.toUpperCase()} • {x.location_area ?? "Chitradurga"}
                        </div>
                        <div style={{ marginTop: 8, fontWeight: 900 }}>
                          {x.price ? `₹ ${x.price}` : "Price: Call"}
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>
            )}

            <div style={{ marginTop: 14, padding: 12, borderRadius: 14, background: "#fafafa", border: "1px solid #eee" }}>
              <b>Safety Tip:</b> Meet in public place and verify item before payment.
            </div>
          </div>
        </div>

        <Footer />
      </section>
    </main>
  );
}

const hero: React.CSSProperties = {
  padding: 28,
  color: "white",
  backgroundImage: "linear-gradient(rgba(11,35,64,.72), rgba(11,35,64,.72)), url(/fort.jpg)",
  backgroundSize: "cover",
  backgroundPosition: "center",
};

const ctaGold: React.CSSProperties = { padding: "12px 16px", borderRadius: 12, background: "#d4a83a", color: "#0b2340", fontWeight: 900, textDecoration: "none" };
const ctaWhite: React.CSSProperties = { padding: "12px 16px", borderRadius: 12, background: "#fff", color: "#0b2340", fontWeight: 900, textDecoration: "none" };

const catGrid: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 12 };
const catTile: React.CSSProperties = { border: "1px solid #eee", borderRadius: 16, background: "#fff", padding: 12, textDecoration: "none", color: "#0b2340", textAlign: "center", boxShadow: "0 6px 18px rgba(11,35,64,0.06)" };
const catIcon: React.CSSProperties = { width: 56, height: 56, objectFit: "cover", borderRadius: 14, display: "block", margin: "0 auto" };

const tileCard: React.CSSProperties = { borderRadius: 14, border: "1px solid #eee", overflow: "hidden", background: "#fff", textDecoration: "none", color: "#0b2340", boxShadow: "0 6px 18px rgba(11,35,64,0.06)" };
const tileImgWrap: React.CSSProperties = { height: 150, background: "#f1f2f6" };
const tileImg: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", display: "block" };
const noImg: React.CSSProperties = { width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, opacity: 0.7 };
