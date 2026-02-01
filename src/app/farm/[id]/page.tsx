"use client";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabaseClient";
import type { FarmPost } from "@/lib/types";

export default function FarmDetail({ params }: { params: { id: string } }) {
  const [item, setItem] = useState<FarmPost | null>(null);

  useEffect(() => {
    supabase.from("farm_posts").select("*").eq("id", params.id).single()
      .then(({ data }) => setItem((data as FarmPost) ?? null));
  }, [params.id]);

  return (
    <main style={{ fontFamily:"system-ui" }}>
      <Nav />
      <section style={{ maxWidth:1150, margin:"0 auto", padding:"0 16px 22px" }}>
        {!item ? <p>Loading…</p> : (
          <>
            <h1 style={{ marginBottom:6 }}>{item.title}</h1>
            <div style={{ opacity:0.75 }}>{item.product.toUpperCase()} • {item.location_area ?? "Chitradurga"}</div>

            <div style={{ marginTop:12, display:"grid", gridTemplateColumns:"1fr 360px", gap:14 }}>
              <div style={{ border:"1px solid #eee", borderRadius:14, padding:12 }}>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:10 }}>
                  {(item.image_urls ?? []).slice(0,6).map((u,i)=>(
                    <img key={i} src={u} style={{ width:"100%", height:140, objectFit:"cover", borderRadius:12 }} />
                  ))}
                </div>
                <p style={{ marginTop:12 }}>{item.description ?? "No description"}</p>
                {item.video_url ? <p>Video: <a href={item.video_url} target="_blank">Open</a></p> : null}
              </div>

              <div style={{ border:"1px solid #eee", borderRadius:14, padding:12 }}>
                <div style={{ fontSize:22, fontWeight:900 }}>{item.price_per_kg ? `₹ ${item.price_per_kg}/kg` : "Call for price"}</div>
                <div style={{ marginTop:10, padding:10, borderRadius:12, background:"#fafafa", border:"1px solid #eee" }}>
                  <b>Contact</b>
                  <div style={{ marginTop:6 }}>{item.contact_phone ? `Phone: ${item.contact_phone}` : "Phone: Not provided"}</div>
                </div>
                <div style={{ marginTop:10, fontSize:13, opacity:0.8 }}>Safety: verify before payment.</div>
              </div>
            </div>
          </>
        )}

        <Footer />
      </section>
    </main>
  );
}
