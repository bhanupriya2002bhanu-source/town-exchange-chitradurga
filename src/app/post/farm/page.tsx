"use client";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabaseClient";
import { uploadImages } from "@/lib/storage";

export default function PostFarmPage() {
  const [ready, setReady] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) window.location.href = "/dashboard";
      else setReady(true);
    });
  }, []);

  async function submit(fd: FormData) {
    setSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return (window.location.href = "/dashboard");

      const image_urls = await uploadImages(files, `farm/${user.id}`);

      const payload = {
        user_id: user.id,
        product: String(fd.get("product") || "other"),
        title: String(fd.get("title") || ""),
        description: String(fd.get("description") || ""),
        price_per_kg: fd.get("price_per_kg") ? Number(fd.get("price_per_kg")) : null,
        quantity: String(fd.get("quantity") || ""),
        harvest_date: fd.get("harvest_date") ? String(fd.get("harvest_date")) : null,
        location_area: String(fd.get("location_area") || ""),
        contact_phone: String(fd.get("contact_phone") || ""),
        video_url: String(fd.get("video_url") || ""),
        image_urls,
        status: "pending"
      };

      const { error } = await supabase.from("farm_posts").insert(payload);
      if (error) throw error;

      alert("Posted! Waiting for admin approval.");
      window.location.href = "/my/farm";
    } catch (e: any) {
      alert(e.message ?? "Error");
    } finally {
      setSubmitting(false);
    }
  }

  if (!ready) return <div style={{ padding:22, fontFamily:"system-ui" }}>Loading…</div>;

  return (
    <main style={{ fontFamily:"system-ui" }}>
      <Nav />
      <section style={{ maxWidth:800, margin:"0 auto", padding:"0 16px 22px" }}>
        <h1>Post Farmer Fresh</h1>
        <form onSubmit={(e)=>{e.preventDefault(); submit(new FormData(e.currentTarget));}} style={box}>
          <label>Product</label>
          <select name="product" style={inp as any}>
            <option value="rice">Rice</option>
            <option value="ragi">Ragi</option>
            <option value="millets">Millets</option>
            <option value="veg">Vegetables</option>
            <option value="fruits">Fruits</option>
            <option value="other">Other</option>
          </select>
          <label>Title</label>
          <input name="title" required style={inp} placeholder="Example: Fresh Ragi 50kg" />
          <label>Price per kg (optional)</label>
          <input name="price_per_kg" type="number" style={inp} placeholder="Example: 45" />
          <label>Quantity</label>
          <input name="quantity" style={inp} placeholder="Example: 50 kg" />
          <label>Harvest date (optional)</label>
          <input name="harvest_date" type="date" style={inp} />
          <label>Location area</label>
          <input name="location_area" style={inp} placeholder="Example: Chitradurga" />
          <label>Description</label>
          <textarea name="description" rows={5} style={inp} placeholder="Details..." />
          <label>Contact phone</label>
          <input name="contact_phone" style={inp} placeholder="+91..." />
          <label>Video URL (YouTube/Instagram optional)</label>
          <input name="video_url" style={inp} placeholder="https://..." />
          <label>Images (up to 6)</label>
          <input type="file" accept="image/*" multiple onChange={(e)=>setFiles(Array.from(e.target.files ?? []).slice(0,6))} />
          <button disabled={submitting} style={btn}>{submitting ? "Posting..." : "Post Farmer Fresh"}</button>
        </form>
        <Footer />
      </section>
    </main>
  );
}

const box: React.CSSProperties = { display:"grid", gap:10, padding:14, border:"1px solid #eee", borderRadius:14 };
const inp: React.CSSProperties = { padding:12, borderRadius:12, border:"1px solid #ccc" };
const btn: React.CSSProperties = { padding:12, borderRadius:12, border:"none", background:"#0b2340", color:"#fff", fontWeight:900 };
