"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function ResetPage() {
  const [sent, setSent] = useState(false);

  async function send(email: string) {
    const redirectTo = `${process.env.NEXT_PUBLIC_SITE_URL}/reset/update`;
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) return alert(error.message);
    setSent(true);
  }

  return (
    <div style={{ fontFamily:"system-ui", maxWidth:520, margin:"0 auto", padding:22 }}>
      <h1>Reset password</h1>
      {sent ? <p>Reset email sent. Check your inbox.</p> : (
        <form onSubmit={(e)=>{e.preventDefault(); const email=(e.currentTarget.elements.namedItem("email") as HTMLInputElement).value; send(email);}}>
          <input name="email" type="email" placeholder="Email" required style={{ width:"100%", padding:12, borderRadius:12, border:"1px solid #ccc" }} />
          <button style={{ marginTop:10, width:"100%", padding:12, borderRadius:12, border:"none", background:"#0b2340", color:"#fff", fontWeight:900 }}>Send reset link</button>
        </form>
      )}
    </div>
  );
}
