"use client";
import { useEffect, useMemo, useState } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabaseClient";
import type { Property } from "@/lib/types";

export default function PropertiesPage() {
  const [items, setItems] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [deal, setDeal] = useState("all");
  const [q, setQ] = useState("");

  useEffect(() => {
    supabase.from("properties").select("*").eq("status","approved").order("created_at",{ascending:false}).limit(200)
      .then(({ data }) => { setItems((data as Property[]) ?? []); setLoading(false); });
  }, []);

  const filtered = useMemo(() => {
    return items.filter(x => {
      const okDeal = deal==="all" ? true : x.deal_type === deal;
      const okQ = !q ? true : (x.title.toLowerCase().includes(q.toLowerCase()) || (x.description ?? "").toLowerCase().includes(q.toLowerCase()));
      return okDeal && okQ;
    });
  }, [items, deal, q]);

  return (
    <main style={{ fontFamily:"system-ui" }}>
      <Nav />
      <section style={{ maxWidth:1150, margin:"0 auto", padding:"0 16px 22px" }}>
        <h1>Properties</h1>
        <div style={{ display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
          <select value={deal} onChange={(e)=>setDeal(e.target.value)} style={sel}>
            <option value="all">Rent + Sale</option>
            <option value="rent">Rent</option>
            <option value="sale">Sale</option>
          </select>
          <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search..." style={inp}/>
          <a href="/post/property" style={btn}>Post Property</a>
        </div>

        {loading ? <p>Loading…</p> : (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:12, marginTop:14 }}>
            {filtered.map(p => (
              <a key={p.id} href={`/property/${p.id}`} style={card}>
                <div style={{ fontWeight:900 }}>{p.title}</div>
                <div style={{ opacity:0.75, marginTop:6 }}>{p.deal_type.toUpperCase()} • {p.property_type.toUpperCase()} • {p.location_area ?? "Chitradurga"}</div>
                <div style={{ marginTop:8, fontWeight:900 }}>{p.amount ? `₹ ${p.amount}` : "Call for price"}</div>
              </a>
            ))}
          </div>
        )}

        <Footer />
      </section>
    </main>
  );
}

const sel: React.CSSProperties = { padding:10, borderRadius:12, border:"1px solid #ddd" };
const inp: React.CSSProperties = { padding:10, borderRadius:12, border:"1px solid #ddd", minWidth:240, flex:"1 1 240px" };
const btn: React.CSSProperties = { padding:"10px 12px", borderRadius:12, background:"#0b2340", color:"#fff", textDecoration:"none", fontWeight:900 };
const card: React.CSSProperties = { padding:14, borderRadius:14, border:"1px solid #eee", textDecoration:"none", color:"#0b2340" };
