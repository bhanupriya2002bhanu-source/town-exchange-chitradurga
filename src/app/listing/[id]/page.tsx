"use client";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabaseClient";
import type { Listing } from "@/lib/types";

type Seller = { full_name: string | null; phone: string | null };

export default function ListingDetail({ params }: { params: { id: string } }) {
  const [item, setItem] = useState<Listing | null>(null);
  const [seller, setSeller] = useState<Seller | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("listings")
        .select("*")
        .eq("id", params.id)
        .single();

      const listing = (data as Listing) ?? null;
      setItem(listing);

      if (listing?.user_id) {
        const { data: prof } = await supabase
          .from("profiles")
          .select("full_name, phone")
          .eq("id", listing.user_id)
          .single();

        setSeller((prof as Seller) ?? null);
      }
    })();
  }, [params.id]);

  return (
    <main style={{ fontFamily:"system-ui" }}>
      <Nav />
      <section style={{ maxWidth:1150, margin:"0 auto", padding:"0 16px 22px" }}>
        {!item ? <p>Loading…</p> : (
          <>
            <h1 style={{ marginBottom:6 }}>{item.title}</h1>
            <div style={{ opacity:0.75 }}>
              {item.category.toUpperCase()} • {item.location_area ?? "Chitradurga"}
            </div>

            {/* ✅ Publisher name */}
            <div style={{ marginTop: 6, opacity: 0.85 }}>
              <b>Posted by:</b> {seller?.full_name ?? "User"}
            </div>

            <div style={{ marginTop:12, display:"grid", gridTemplateColumns:"1fr 360px", gap:14 }}>
              <div style={{ border:"1px solid #eee", borderRadius:14, padding:12 }}>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:10 }}>
                  {(item.image_urls ?? []).slice(0, 6).map((u, idx) => (
                    <img key={idx} src={u} style={{ width:"100%", height:140, objectFit:"cover", borderRadius:12 }} />
                  ))}
                </div>
                <p style={{ marginTop:12 }}>{item.description ?? "No description"}</p>
              </div>

              <div style={{ border:"1px solid #eee", borderRadius:14, padding:12 }}>
                <div style={{ fontSize:22, fontWeight:900 }}>
                  {item.price ? `₹ ${item.price}` : "Price: Call"}
                </div>

                <div style={{ marginTop:10, padding:10, borderRadius:12, background:"#fafafa", border:"1px solid #eee" }}>
                  <b>Contact</b>

                  {/* ✅ Show seller name + phone */}
                  <div style={{ marginTop:6 }}>
                    <div><b>Name:</b> {seller?.full_name ?? "User"}</div>
                    <div><b>Phone:</b> {item.contact_phone || seller?.phone || "Not provided"}</div>
                  </div>
                </div>

                <div style={{ marginTop:10, fontSize:13, opacity:0.8 }}>
                  Safety: meet in public place and verify item before payment.
                </div>
              </div>
            </div>
          </>
        )}

        <Footer />
      </section>
    </main>
  );
}
