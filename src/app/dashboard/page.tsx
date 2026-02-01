"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { getMyProfile } from "@/lib/profile";
import type { Profile, Listing } from "@/lib/types";

type Counts = { listings: number; properties: number; farms: number };

export default function DashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [counts, setCounts] = useState<Counts>({ listings: 0, properties: 0, farms: 0 });
  const [myAds, setMyAds] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  const isAdmin = useMemo(() => profile?.role === "admin", [profile]);

  async function refresh() {
    setLoading(true);
    const p = await getMyProfile();
    setProfile(p);

    if (p) {
      const [{ count: lc }, { count: pc }, { count: fc }] = await Promise.all([
        supabase.from("listings").select("id", { count: "exact", head: true }).eq("user_id", p.id),
        supabase.from("properties").select("id", { count: "exact", head: true }).eq("user_id", p.id),
        supabase.from("farm_posts").select("id", { count: "exact", head: true }).eq("user_id", p.id),
      ]);
      setCounts({ listings: lc ?? 0, properties: pc ?? 0, farms: fc ?? 0 });

      const { data: ads } = await supabase
        .from("listings")
        .select("*")
        .eq("user_id", p.id)
        .order("created_at", { ascending: false })
        .limit(4);

      setMyAds((ads as Listing[]) ?? []);
    }

    setLoading(false);
  }

  useEffect(() => {
    refresh();
    const channel = supabase
      .channel("realtime-myads")
      .on("postgres_changes", { event: "*", schema: "public", table: "listings" }, () => refresh())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // AUTH
  async function signup(email: string, password: string, full_name: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name } },
    });
    if (error) return alert(error.message);

    const userId = data.user?.id;
    if (userId) await supabase.from("profiles").update({ full_name }).eq("id", userId);

    alert("Signup done. Now login (or confirm email if enabled).");
  }

  async function login(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return alert(error.message);
    await refresh();
  }

  async function logout() {
    await supabase.auth.signOut();
    await refresh();
  }

  if (loading) return <div style={{ padding: 22, fontFamily: "system-ui" }}>Loading…</div>;

  // NOT LOGGED IN
  if (!profile) {
    return (
      <div style={{ fontFamily: "system-ui", maxWidth: 820, margin: "0 auto", padding: 22 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <img src="/logo.svg" alt="Town Exchange" style={{ height: 52 }} />
          <div>
            <div style={{ fontWeight: 900, fontSize: 18 }}>Town Exchange Chitradurga</div>
            <div style={{ opacity: 0.75 }}>From Fort City to Your Home</div>
          </div>
        </div>

        <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              login(String(fd.get("email")), String(fd.get("password")));
            }}
            style={loginBox}
          >
            <div style={{ fontWeight: 900, fontSize: 18 }}>Login</div>
            <div style={{ marginTop: 10, display: "grid", gap: 10 }}>
              <input name="email" type="email" placeholder="Email" required style={inp} />
              <input name="password" type="password" placeholder="Password" required style={inp} />
              <button style={btnNavy}>Login</button>
              <a href="/reset" style={{ textDecoration: "none" }}>Forgot password?</a>
            </div>
          </form>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              signup(String(fd.get("email")), String(fd.get("password")), String(fd.get("full_name")));
            }}
            style={loginBox}
          >
            <div style={{ fontWeight: 900, fontSize: 18 }}>Create account</div>
            <div style={{ marginTop: 10, display: "grid", gap: 10 }}>
              <input name="full_name" placeholder="Full name" required style={inp} />
              <input name="email" type="email" placeholder="Email" required style={inp} />
              <input name="password" type="password" placeholder="Password (min 6)" required style={inp} />
              <button style={btnGold}>Sign up</button>
            </div>
          </form>
        </div>

        <div style={{ marginTop: 18, opacity: 0.85 }}>
          Software designed & developed by <b>BasMan Technology</b>
        </div>
      </div>
    );
  }

  // LOGGED IN
  return (
    <div style={{ display: "grid", gridTemplateColumns: "270px 1fr", minHeight: "100vh", fontFamily: "system-ui" }}>
      <aside style={sidebar}>
        <img src="/logo.svg" alt="logo" style={{ height: 46 }} />

        <div style={{ marginTop: 14, opacity: 0.95 }}>Welcome back,</div>
        <div style={{ fontSize: 18, fontWeight: 900 }}>{profile.full_name || "User"}</div>

        <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span style={pill}>CHITRADURGA</span>
          {isAdmin ? <span style={pillGold}>ADMIN</span> : <span style={pill}>USER</span>}
        </div>

        <nav style={{ marginTop: 18, display: "grid", gap: 10 }}>
          <a href="/" style={navLink}>🏠 Home</a>
          <a href="/browse" style={navLink}>🔎 Browse Ads</a>
          <a href="/properties" style={navLink}>🏡 Properties</a>
          <a href="/farmers" style={navLink}>🌾 Farmer Fresh</a>

          <div style={divider} />

          <a href="/my/listings" style={navLink}>📦 My Ads</a>
          <a href="/my/properties" style={navLink}>🏠 My Property Listings</a>
          <a href="/my/farm" style={navLink}>🌾 My Farmer Listings</a>

          <div style={divider} />

          <a href="/post/listing" style={navLink}>➕ Post New Ad</a>
          <a href="/post/property" style={navLink}>➕ Post Property</a>
          <a href="/post/farm" style={navLink}>➕ Post Farmer Fresh</a>

          {isAdmin && (
            <>
              <div style={divider} />
              <a href="/admin" style={navLink}>🛡️ Admin Panel</a>
            </>
          )}

          <button onClick={logout} style={logoutBtn}>Logout</button>
        </nav>

        <div style={{ position: "absolute", bottom: 16, left: 18, right: 18, opacity: 0.85, fontSize: 12 }}>
          Software designed & developed by <b>BasMan Technology</b>
        </div>
      </aside>

      <main style={main}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div>
            <h1 style={{ margin: 0 }}>Dashboard</h1>
            <div style={{ opacity: 0.75, marginTop: 4 }}>From Fort City to Your Home</div>
          </div>

          <div style={{ marginLeft: "auto", display: "flex", gap: 10, flexWrap: "wrap" }}>
            <a href="/post/listing" style={topBtn}>Post Ad</a>
            <a href="/browse" style={topBtnGhost}>Browse</a>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 330px", gap: 14, marginTop: 14 }}>
          <section>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
              <a href="/my/listings" style={cardBig}>
                <div style={{ fontWeight: 900 }}>My Active Ads</div>
                <div style={{ opacity: 0.75, marginTop: 6 }}>View & manage listings</div>
              </a>
              <a href="/my/properties" style={cardBig}>
                <div style={{ fontWeight: 900 }}>Property Listings</div>
                <div style={{ opacity: 0.75, marginTop: 6 }}>Rent / Sale posts</div>
              </a>
              <a href="/my/farm" style={cardBig}>
                <div style={{ fontWeight: 900 }}>Farmer Listings</div>
                <div style={{ opacity: 0.75, marginTop: 6 }}>Rice, Ragi, Millets</div>
              </a>
            </div>

            {/* My Ads (2 columns = 2 rows look) */}
            <div style={{ ...panel, marginTop: 12 }}>
              <div style={{ display: "flex", alignItems: "center" }}>
                <div style={{ fontWeight: 900, fontSize: 18 }}>My Active Ads</div>
                <a href="/my/listings" style={{ marginLeft: "auto", textDecoration: "none", fontWeight: 900 }}>
                  View All →
                </a>
              </div>

              {myAds.length === 0 ? (
                <p style={{ marginTop: 12, opacity: 0.8 }}>No ads yet. Post your first ad.</p>
              ) : (
                <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  {myAds.map((x) => {
                    const cover = x.image_urls?.[0] || getDummyListingImage(x.category);
                    return (
                      <a key={x.id} href={`/listing/${x.id}`} style={adRow}>
                        <div style={adThumbWrap}>
                          <img src={cover} alt={x.title} style={adThumb} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 900, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {x.title}
                          </div>
                          <div style={{ opacity: 0.75, fontSize: 13, marginTop: 4 }}>
                            {x.category.toUpperCase()} • {x.location_area ?? "Chitradurga"}
                          </div>
                          <div style={{ marginTop: 8, fontWeight: 900 }}>
                            {x.price ? `₹ ${x.price}` : "Call for price"}
                          </div>
                          <div style={{ marginTop: 6, fontSize: 12 }}>
                            <span style={statusPill(x.status)}>{x.status.toUpperCase()}</span>
                          </div>
                        </div>
                      </a>
                    );
                  })}
                </div>
              )}

              <div style={{ textAlign: "center", marginTop: 14 }}>
                <a href="/post/listing" style={ctaBottom}>Post New Ad</a>
              </div>
            </div>
          </section>

          <aside>
            <div style={panel}>
              <div style={{ fontWeight: 900, fontSize: 18 }}>Dashboard Insights</div>
              <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                <div style={insightRow}><span>Active Ads</span><span style={badge}>{counts.listings}</span></div>
                <div style={insightRow}><span>Property Listing</span><span style={badgeGold}>{counts.properties}</span></div>
                <div style={insightRow}><span>Farmer Listing</span><span style={badgeGreen}>{counts.farms}</span></div>
              </div>
            </div>

            <div style={{ ...panel, marginTop: 12 }}>
              <div style={{ fontWeight: 900, fontSize: 18 }}>Quick Links</div>
              <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                <a href="/" style={quickLink}>🏠 Home</a>
                <a href="/browse" style={quickLink}>🔎 Browse Ads</a>
                <a href="/properties" style={quickLink}>🏡 Properties</a>
                <a href="/farmers" style={quickLink}>🌾 Farmer Fresh</a>
                {isAdmin && <a href="/admin" style={quickLink}>🛡️ Admin Panel</a>}
              </div>
            </div>

            <div style={{ ...panel, marginTop: 12, fontSize: 13, opacity: 0.85 }}>
              Town Exchange Chitradurga is a local marketplace for buying, selling, renting and connecting within the Fort City region.
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

/* Colors / layout */
const sidebar: React.CSSProperties = {
  background: "linear-gradient(180deg, #0b2340 0%, #081a31 100%)",
  color: "white",
  padding: 18,
  position: "relative",
};
const main: React.CSSProperties = { padding: 22, background: "#f6f4ef" };
const panel: React.CSSProperties = {
  padding: 14,
  borderRadius: 16,
  background: "#fff",
  border: "1px solid #e9e9e9",
  boxShadow: "0 6px 18px rgba(11,35,64,0.06)",
};
const navLink: React.CSSProperties = { color: "white", textDecoration: "none", fontWeight: 800 };
const divider: React.CSSProperties = { height: 1, background: "rgba(255,255,255,.15)", margin: "8px 0" };

const logoutBtn: React.CSSProperties = {
  marginTop: 10,
  padding: 10,
  borderRadius: 12,
  border: "none",
  fontWeight: 900,
  cursor: "pointer",
};

const pill: React.CSSProperties = {
  padding: "6px 10px",
  borderRadius: 999,
  background: "rgba(255,255,255,.12)",
  fontSize: 12,
  fontWeight: 900,
};
const pillGold: React.CSSProperties = {
  padding: "6px 10px",
  borderRadius: 999,
  background: "#d4a83a",
  color: "#0b2340",
  fontSize: 12,
  fontWeight: 900,
};

const topBtn: React.CSSProperties = {
  padding: "10px 12px",
  borderRadius: 12,
  background: "#0b2340",
  color: "#fff",
  textDecoration: "none",
  fontWeight: 900,
};
const topBtnGhost: React.CSSProperties = {
  padding: "10px 12px",
  borderRadius: 12,
  background: "#fff",
  border: "1px solid #e5e5e5",
  color: "#0b2340",
  textDecoration: "none",
  fontWeight: 900,
};

const cardBig: React.CSSProperties = {
  padding: 14,
  borderRadius: 16,
  background: "#fff",
  border: "1px solid #e9e9e9",
  textDecoration: "none",
  color: "#0b2340",
  boxShadow: "0 6px 18px rgba(11,35,64,0.06)",
};

const adRow: React.CSSProperties = {
  display: "flex",
  gap: 12,
  alignItems: "center",
  border: "1px solid #eee",
  borderRadius: 14,
  padding: 12,
  background: "#fff",
  textDecoration: "none",
  color: "#0b2340",
};

const adThumbWrap: React.CSSProperties = {
  width: 86,
  height: 64,
  borderRadius: 12,
  overflow: "hidden",
  background: "#f1f2f6",
  flex: "0 0 auto",
};
const adThumb: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", display: "block" };

const insightRow: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: 12,
  borderRadius: 14,
  border: "1px solid #eee",
  background: "#fafafa",
  fontWeight: 800,
};

const badge: React.CSSProperties = { padding: "4px 10px", borderRadius: 999, background: "#0b2340", color: "#fff", fontWeight: 900 };
const badgeGold: React.CSSProperties = { padding: "4px 10px", borderRadius: 999, background: "#d4a83a", color: "#0b2340", fontWeight: 900 };
const badgeGreen: React.CSSProperties = { padding: "4px 10px", borderRadius: 999, background: "#2f8f2f", color: "#fff", fontWeight: 900 };

const quickLink: React.CSSProperties = {
  padding: 12,
  borderRadius: 14,
  border: "1px solid #eee",
  background: "#fafafa",
  textDecoration: "none",
  color: "#0b2340",
  fontWeight: 900,
};

const ctaBottom: React.CSSProperties = {
  display: "inline-block",
  marginTop: 8,
  padding: "12px 18px",
  borderRadius: 14,
  background: "#d4a83a",
  color: "#0b2340",
  textDecoration: "none",
  fontWeight: 900,
};

const loginBox: React.CSSProperties = { padding: 14, borderRadius: 14, border: "1px solid #eee", background: "#fff" };
const inp: React.CSSProperties = { padding: 12, borderRadius: 12, border: "1px solid #ccc" };
const btnNavy: React.CSSProperties = { padding: 12, borderRadius: 12, border: "none", background: "#0b2340", color: "#fff", fontWeight: 900 };
const btnGold: React.CSSProperties = { padding: 12, borderRadius: 12, border: "none", background: "#d4a83a", color: "#0b2340", fontWeight: 900 };

function statusPill(status: Listing["status"]) {
  const base: React.CSSProperties = {
    padding: "3px 10px",
    borderRadius: 999,
    fontWeight: 900,
    display: "inline-block",
    border: "1px solid transparent",
  };
  if (status === "approved") return { ...base, background: "#e9f7ee", color: "#167a2f", borderColor: "#bfe7cc" };
  if (status === "pending") return { ...base, background: "#fff7e6", color: "#9a6b00", borderColor: "#ffe0a3" };
  return { ...base, background: "#fdecec", color: "#a10f0f", borderColor: "#f6bcbc" };
}

function getDummyListingImage(category: string) {
  const map: Record<string, string> = {
    cars: "/icons/car.png",
    bikes: "/icons/bike.png",
    cycles: "/icons/cycle.png",
    mobiles: "/icons/mobile.png",
    furniture: "/icons/furniture.png",
    clothes: "/icons/clothes.png",
    electronics: "/icons/default.png",
    others: "/icons/default.png",
  };
  return map[category] || "/icons/default.png";
}
