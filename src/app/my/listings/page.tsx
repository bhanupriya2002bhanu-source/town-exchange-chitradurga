"use client";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabaseClient";
import type { Listing } from "@/lib/types";

export default function MyListings() {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return (window.location.href="/dashboard");
      const { data } = await supabase.from("listings").select("*").eq("user_id", user.id).order("created_at",{ascending:false});
      setItems((data as Listing[]) ?? []);
      setLoading(false);
    })();
  }, []);

  async function remove(id: string) {
    if (!confirm("Delete this ad?")) return;
    const { error } = await supabase.from("listings").delete().eq("id", id);
    if (error) return alert(error.message);
    setItems(items.filter(x=>x.id!==id));
  }

  return (
    <main style={{ fontFamily:"system-ui" }}>
      <Nav />
      <section style={{ maxWidth:1150, margin:"0 auto", padding:"0 16px 22px" }}>
        <h1>My Ads</h1>
        <a href="/post/listing" style={{ textDecoration:"none", fontWeight:900 }}>➕ Post New Ad</a>
        {loading ? <p>Loading…</p> : (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:12, marginTop:14 }}>
            {items.map(x => (
              <div key={x.id} style={{ border:"1px solid #eee", borderRadius:14, padding:14 }}>
                <b>{x.title}</b>
                <div style={{ opacity:0.75, marginTop:6 }}>{x.status.toUpperCase()} • {x.category.toUpperCase()}</div>
                <button onClick={()=>remove(x.id)} style={{ marginTop:10, padding:"8px 10px", borderRadius:10, border:"1px solid #ddd" }}>Delete</button>
              </div>
            ))}
          </div>
        )}
        <Footer />
      </section>
    </main>
  );
}
