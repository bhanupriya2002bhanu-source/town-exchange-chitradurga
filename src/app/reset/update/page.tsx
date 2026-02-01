"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function UpdatePasswordPage() {
  const [done, setDone] = useState(false);

  async function update(pass: string) {
    const { error } = await supabase.auth.updateUser({ password: pass });
    if (error) return alert(error.message);
    setDone(true);
  }

  return (
    <div style={{ fontFamily:"system-ui", maxWidth:520, margin:"0 auto", padding:22 }}>
      <h1>Set new password</h1>
      {done ? <p>Password updated. Go to <a href="/dashboard">Dashboard</a>.</p> : (
        <form onSubmit={(e)=>{e.preventDefault(); const pass=(e.currentTarget.elements.namedItem("password") as HTMLInputElement).value; update(pass);}}>
          <input name="password" type="password" placeholder="New password" required style={{ width:"100%", padding:12, borderRadius:12, border:"1px solid #ccc" }} />
          <button style={{ marginTop:10, width:"100%", padding:12, borderRadius:12, border:"none", background:"#d4a83a", color:"#0b2340", fontWeight:900 }}>Update</button>
        </form>
      )}
    </div>
  );
}
