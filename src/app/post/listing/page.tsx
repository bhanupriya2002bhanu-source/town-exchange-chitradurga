"use client";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabaseClient";
import { uploadImages } from "@/lib/storage";
import type { ListingCategory } from "@/lib/types";

const cats: { key: ListingCategory; label: string }[] = [
  { key: "cars", label: "Cars" },
  { key: "bikes", label: "Bikes" },
  { key: "cycles", label: "Cycles" },
  { key: "mobiles", label: "Mobiles" },
  { key: "clothes", label: "Clothes" },
  { key: "furniture", label: "Furniture" },
  { key: "electronics", label: "Electronics" },
  { key: "others", label: "Others" },
];

export default function PostListingPage() {
  const [ready, setReady] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // Ensure login
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        window.location.href = "/dashboard";
      } else {
        setReady(true);
      }
    });
  }, []);

  async function submit(fd: FormData) {
    setSubmitting(true);
    try {
      // Get logged-in user
      const {
        data: { user },
        error: userErr,
      } = await supabase.auth.getUser();

      if (userErr || !user) {
        alert("User not logged in");
        window.location.href = "/dashboard";
        return;
      }

      // 🔎 WHOAMI DEBUG
      const who = await supabase.rpc("whoami");
      console.log("WHOAMI RESULT:", who.data);
      alert("WHOAMI RESULT: " + JSON.stringify(who.data));

      // Upload images
      const image_urls = await uploadImages(files, `listings/${user.id}`);

      // Payload
      const payload = {
        user_id: user.id,
        title: String(fd.get("title") || ""),
        description: String(fd.get("description") || ""),
        category: String(fd.get("category") || "others"),
        price: fd.get("price") ? Number(fd.get("price")) : null,
        location_area: String(fd.get("location_area") || ""),
        contact_phone: String(fd.get("contact_phone") || ""),
        contact_whatsapp: String(fd.get("contact_whatsapp") || ""),
        image_urls,
        status: "pending",
      };

      console.log("INSERT PAYLOAD:", payload);

      // INSERT
      const { data, error } = await supabase
        .from("listings")
        .insert(payload)
        .select();

      if (error) {
        console.error("INSERT ERROR FULL:", error);
        alert("INSERT ERROR FULL: " + JSON.stringify(error));
        return;
      }

      console.log("INSERT SUCCESS:", data);
      alert("Posted! Waiting for admin approval.");
      window.location.href = "/my/listings";

    } catch (e: any) {
      console.error("UNEXPECTED ERROR:", e);
      alert("UNEXPECTED ERROR: " + (e?.message ?? JSON.stringify(e)));
    } finally {
      setSubmitting(false);
    }
  }

  if (!ready) {
    return <div style={{ padding: 22, fontFamily: "system-ui" }}>Loading…</div>;
  }

  return (
    <main style={{ fontFamily: "system-ui" }}>
      <Nav />
      <section style={{ maxWidth: 800, margin: "0 auto", padding: "0 16px 22px" }}>
        <h1>Post Buy / Sell Ad</h1>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(new FormData(e.currentTarget));
          }}
          style={box}
        >
          <label>Title</label>
          <input name="title" required style={inp} />

          <label>Category</label>
          <select name="category" style={inp as any}>
            {cats.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </select>

          <label>Price (optional)</label>
          <input name="price" type="number" style={inp} />

          <label>Location area</label>
          <input name="location_area" style={inp} />

          <label>Description</label>
          <textarea name="description" rows={5} style={inp} />

          <label>Contact phone</label>
          <input name="contact_phone" style={inp} />

          <label>WhatsApp (optional)</label>
          <input name="contact_whatsapp" style={inp} />

          <label>Images (up to 6)</label>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) =>
              setFiles(Array.from(e.target.files ?? []).slice(0, 6))
            }
          />

          <button disabled={submitting} style={btn}>
            {submitting ? "Posting..." : "Post Ad"}
          </button>
        </form>

        <Footer />
      </section>
    </main>
  );
}

const box: React.CSSProperties = {
  display: "grid",
  gap: 10,
  padding: 14,
  border: "1px solid #eee",
  borderRadius: 14,
};

const inp: React.CSSProperties = {
  padding: 12,
  borderRadius: 12,
  border: "1px solid #ccc",
};

const btn: React.CSSProperties = {
  padding: 12,
  borderRadius: 12,
  border: "none",
  background: "#0b2340",
  color: "#fff",
  fontWeight: 900,
};
