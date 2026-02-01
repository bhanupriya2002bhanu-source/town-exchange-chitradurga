"use client";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabaseClient";
import { getMyProfile } from "@/lib/profile";
import type { Listing, Property, FarmPost } from "@/lib/types";

export default function AdminPage() {
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(true);

  const [pendingListings, setPendingListings] = useState<Listing[]>([]);
  const [pendingProps, setPendingProps] = useState<Property[]>([]);
  const [pendingFarms, setPendingFarms] = useState<FarmPost[]>([]);

  const [counts, setCounts] = useState({ users:0, listings:0, properties:0, farms:0 });

  async function load() {
    setLoading(true);
    const me = await getMyProfile();
    if (!me || me.role !== "admin") { setOk(false); setLoading(false); return; }
    setOk(true);

    const users = await supabase.from("profiles").select("id", { count:"exact", head:true });
    const listings = await supabase.from("listings").select("id", { count:"exact", head:true });
    const properties = await supabase.from("properties").select("id", { count:"exact", head:true });
    const farms = await supabase.from("farm_posts").select("id", { count:"exact", head:true });

    setCounts({
      users: users.count ?? 0,
      listings: listings.count ?? 0,
      properties: properties.count ?? 0,
      farms: farms.count ?? 0,
    });

    const pl = await supabase.from("listings").select("*").eq("status","pending").order("created_at",{ascending:false}).limit(50);
    const pp = await supabase.from("properties").select("*").eq("status","pending").order("created_at",{ascending:false}).limit(50);
    const pf = await supabase.from("farm_posts").select("*").eq("status","pending").order("created_at",{ascending:false}).limit(50);

    setPendingListings((pl.data as any[]) ?? []);
    setPendingProps((pp.data as any[]) ?? []);
    setPendingFarms((pf.data as any[]) ?? []);

    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function setStatus(table: "listings"|"properties"|"farm_posts", id: string, status: string) {
    const { error } = await supabase.from(table).update({ status }).eq("id", id);
    if (error) return alert(error.message);
    await load();
  }

  if (loading) return <div style={{ padding:22, fontFamily:"system-ui" }}>Loading…</div>;
  if (!ok) return <div style={{ padding:22, fontFamily:"system-ui" }}>Admin only.</div>;

  return (
    <main style={{ fontFamily:"system-ui" }}>
      <Nav />
      <section style={{ maxWidth:1150, margin:"0 auto", padding:"0 16px 22px" }}>
        <h1>Admin</h1>

        <div style={{ display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:12 }}>
          {[
            ["Users", counts.users],
            ["Listings", counts.listings],
            ["Properties", counts.properties],
            ["Farmer Posts", counts.farms],
          ].map(([k,v]) => (
            <div key={String(k)} style={{ border:"1px solid #eee", borderRadius:14, padding:14 }}>
              <div style={{ opacity:0.75 }}>{k}</div>
              <div style={{ fontSize:26, fontWeight:900 }}>{String(v)}</div>
            </div>
          ))}
        </div>

        <div style={{ marginTop:14 }}>
          <a href="/api/export" style={{ display:"inline-block", padding:"10px 12px", borderRadius:12, background:"#0b2340", color:"#fff", textDecoration:"none", fontWeight:900 }}>Export Excel (approved)</a>
          <div style={{ opacity:0.75, marginTop:6 }}>For full users export you can later add service-role key server route.</div>
        </div>

        <h2 style={{ marginTop:22 }}>Pending Listings</h2>
        {pendingListings.length===0 ? <p>No pending listings.</p> : pendingListings.map(x => (
          <div key={x.id} style={row}>
            <b>{x.title}</b>
            <span style={{ opacity:0.75 }}>{x.category}</span>
            <div style={{ marginLeft:"auto", display:"flex", gap:8 }}>
              <button onClick={()=>setStatus("listings", x.id, "approved")} style={btnOk}>Approve</button>
              <button onClick={()=>setStatus("listings", x.id, "rejected")} style={btnNo}>Reject</button>
            </div>
          </div>
        ))}

        <h2 style={{ marginTop:22 }}>Pending Properties</h2>
        {pendingProps.length===0 ? <p>No pending properties.</p> : pendingProps.map(x => (
          <div key={x.id} style={row}>
            <b>{x.title}</b>
            <span style={{ opacity:0.75 }}>{x.deal_type}/{x.property_type}</span>
            <div style={{ marginLeft:"auto", display:"flex", gap:8 }}>
              <button onClick={()=>setStatus("properties", x.id, "approved")} style={btnOk}>Approve</button>
              <button onClick={()=>setStatus("properties", x.id, "rejected")} style={btnNo}>Reject</button>
            </div>
          </div>
        ))}

        <h2 style={{ marginTop:22 }}>Pending Farmer Posts</h2>
        {pendingFarms.length===0 ? <p>No pending farmer posts.</p> : pendingFarms.map(x => (
          <div key={x.id} style={row}>
            <b>{x.title}</b>
            <span style={{ opacity:0.75 }}>{x.product}</span>
            <div style={{ marginLeft:"auto", display:"flex", gap:8 }}>
              <button onClick={()=>setStatus("farm_posts", x.id, "approved")} style={btnOk}>Approve</button>
              <button onClick={()=>setStatus("farm_posts", x.id, "rejected")} style={btnNo}>Reject</button>
            </div>
          </div>
        ))}

        <Footer />
      </section>
    </main>
  );
}

const row: React.CSSProperties = { display:"flex", gap:10, alignItems:"center", border:"1px solid #eee", borderRadius:14, padding:12, marginTop:10 };
const btnOk: React.CSSProperties = { padding:"8px 10px", borderRadius:10, border:"none", background:"#2f8f2f", color:"#fff", fontWeight:900 };
const btnNo: React.CSSProperties = { padding:"8px 10px", borderRadius:10, border:"none", background:"#b00020", color:"#fff", fontWeight:900 };
