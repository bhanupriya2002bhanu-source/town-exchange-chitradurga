"use client";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabaseClient";
import { uploadImages } from "@/lib/storage";

export default function PostPropertyPage() {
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

      const image_urls = await uploadImages(files, `properties/${user.id}`);

      const payload = {
        user_id: user.id,
        deal_type: String(fd.get("deal_type") || "rent"),
        property_type: String(fd.get("property_type") || "house"),
        title: String(fd.get("title") || ""),
        description: String(fd.get("description") || ""),
        amount: fd.get("amount") ? Number(fd.get("amount")) : null,
        location_area: String(fd.get("location_area") || ""),
        contact_phone: String(fd.get("contact_phone") || ""),
        image_urls,
        status: "pending"
      };

      const { error } = await supabase.from("properties").insert(payload);
      if (error) throw error;

      alert("Posted! Waiting for admin approval.");
      window.location.href = "/my/properties";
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
        <h1>Post Property</h1>
        <form onSubmit={(e)=>{e.preventDefault(); submit(new FormData(e.currentTarget));}} style={box}>
          <label>Deal</label>
          <select name="deal_type" style={inp as any}>
            <option value="rent">Rent</option>
            <option value="sale">Sale</option>
          </select>
          <label>Type</label>
          <select name="property_type" style={inp as any}>
            <option value="house">House</option>
            <option value="room">Room</option>
            <option value="pg">PG</option>
            <option value="plot">Plot</option>
          </select>
          <label>Title</label>
          <input name="title" required style={inp} placeholder="Example: 2BHK for rent" />
          <label>Amount (optional)</label>
          <input name="amount" type="number" style={inp} placeholder="Example: 12000" />
          <label>Location area</label>
          <input name="location_area" style={inp} placeholder="Example: Chitradurga" />
          <label>Description</label>
          <textarea name="description" rows={5} style={inp} placeholder="Details..." />
          <label>Contact phone</label>
          <input name="contact_phone" style={inp} placeholder="+91..." />
          <label>Images (up to 6)</label>
          <input type="file" accept="image/*" multiple onChange={(e)=>setFiles(Array.from(e.target.files ?? []).slice(0,6))} />
          <button disabled={submitting} style={btn}>{submitting ? "Posting..." : "Post Property"}</button>
        </form>
        <Footer />
      </section>
    </main>
  );
}

const box: React.CSSProperties = { display:"grid", gap:10, padding:14, border:"1px solid #eee", borderRadius:14 };
const inp: React.CSSProperties = { padding:12, borderRadius:12, border:"1px solid #ccc" };
const btn: React.CSSProperties = { padding:12, borderRadius:12, border:"none", background:"#0b2340", color:"#fff", fontWeight:900 };
