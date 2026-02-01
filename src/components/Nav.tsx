"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function Nav() {
  const [logged, setLogged] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setLogged(!!data.user));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setLogged(!!session?.user));
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <header style={wrap}>
      <div style={inner}>
        <a href="/" style={{ display: "flex", alignItems: "center", gap: 12, textDecoration: "none" }}>
          <img src="/logo.svg" alt="Town Exchange" style={{ height: 56 }} />
        </a>

        <nav style={nav}>
          <a href="/browse" style={navBtn}>Browse</a>
          <a href="/properties" style={navBtn}>Properties</a>
          <a href="/farmers" style={navBtn}>Farmer Fresh</a>
          <a href="/dashboard" style={navBtnPrimary}>{logged ? "Dashboard" : "Login / Signup"}</a>
        </nav>
      </div>
    </header>
  );
}

const wrap: React.CSSProperties = { background: "#ffffff", borderBottom: "1px solid #eee" };
const inner: React.CSSProperties = { maxWidth: 1150, margin: "0 auto", padding: "14px 16px", display: "flex", alignItems: "center", gap: 12 };
const nav: React.CSSProperties = { marginLeft: "auto", display: "flex", gap: 10, flexWrap: "wrap" };

const navBtn: React.CSSProperties = {
  padding: "10px 14px",
  borderRadius: 14,
  border: "1px solid #e5e5e5",
  background: "#ffffff",
  textDecoration: "none",
  color: "#0b2340",
  fontWeight: 900,
};

const navBtnPrimary: React.CSSProperties = {
  padding: "10px 14px",
  borderRadius: 14,
  border: "1px solid #0b2340",
  background: "#0b2340",
  textDecoration: "none",
  color: "#ffffff",
  fontWeight: 900,
};
