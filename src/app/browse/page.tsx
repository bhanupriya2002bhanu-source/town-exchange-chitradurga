"use client";
import { useEffect, useMemo, useState } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabaseClient";
import type { Listing, ListingCategory } from "@/lib/types";

const categories: { key: ListingCategory; label: string }[] = [
  { key:"cars", label:"Cars" }, { key:"bikes", label:"Bikes" }, { key:"cycles", label:"Cycles" }, { key:"mobiles", label:"Mobiles" },
  { key:"clothes", label:"Clothes" }, { key:"furniture", label:"Furniture" }, { key:"electronics", label:"Electronics" }, { key:"others", label:"Others" },
];

export default function BrowsePage() {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [cat, setCat] = useState<string>("all");
  const [q, setQ] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initial = params.get("cat");
    if (initial) setCat(initial);
  }, []);

  useEffect(() => {
    supabase.from("listings").select("*").eq("status","approved").order("created_at",{ascending:false}).limit(200)
      .then(({ data }) => { setItems((data as Listing[]) ?? []); setLoading(false); });
  }, []);

  const filtered = useMemo(() => {
    return items.filter(x => {
      const okCat = cat==="all" ? true : x.category === cat;
      const okQ = !q ? true : (x.title.toLowerCase().includes(q.toLowerCase()) || (x.description ?? "").toLowerCase().includes(q.toLowerCase()));
      return okCat && okQ;
    });
  }, [items, cat, q]);

  return (
    <main style={{ fontFamily:"system-ui" }}>
      <Nav />
      <section style={{ maxWidth:1150, margin:"0 auto", padding:"0 16px 22px" }}>
        <h1>Browse Ads</h1>

        <div style={{ display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
          <select value={cat} onChange={(e)=>setCat(e.target.value)} style={sel}>
            <option value="all">All categories</option>
            {categories.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
          <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search..." style={inp} />
          <a href="/post/listing" style={btn}>Post Ad</a>
        </div>

        {loading ? <p>Loading…</p> : (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:12, marginTop:14 }}>
            {filtered.map(item => {
              const cover = item.image_urls?.[0] || "";
              return (
                <a key={item.id} href={`/listing/${item.id}`} style={card}>
                  <div style={thumbWrap}>
                    {cover ? <img src={cover} alt={item.title} style={thumbImg} /> : <div style={noImg}>No Image</div>}
                  </div>
                  <div style={{ padding:12 }}>
                    <div style={{ fontWeight:900, fontSize:18 }}>{item.title}</div>
                    <div style={{ opacity:0.75, marginTop:6 }}>{item.category.toUpperCase()} • {item.location_area ?? "Chitradurga"}</div>
                    <div style={{ marginTop:8, fontWeight:900 }}>{item.price ? `₹ ${item.price}` : "Price: Call"}</div>
                  </div>
                </a>
              );
            })}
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
const card: React.CSSProperties = { borderRadius:14, border:"1px solid #eee", textDecoration:"none", color:"#0b2340", overflow:"hidden", background:"#fff", boxShadow:"0 6px 18px rgba(11,35,64,0.06)" };
const thumbWrap: React.CSSProperties = { width:"100%", height:170, background:"#f3f4f6" };
const thumbImg: React.CSSProperties = { width:"100%", height:"100%", objectFit:"cover", display:"block" };
const noImg: React.CSSProperties = { width:"100%", height:"100%", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:900, opacity:0.7 };
