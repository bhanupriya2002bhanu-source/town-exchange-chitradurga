import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { createClient } from "@supabase/supabase-js";

// Exports approved data only (safe with anon key)
// For exporting users + all data securely, use Supabase service role key (server-only).
export async function GET() {
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [listings, properties, farms] = await Promise.all([
    sb.from("listings").select("*").eq("status","approved"),
    sb.from("properties").select("*").eq("status","approved"),
    sb.from("farm_posts").select("*").eq("status","approved"),
  ]);

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(listings.data ?? []), "Listings");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(properties.data ?? []), "Properties");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(farms.data ?? []), "FarmerFresh");

  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

  return new NextResponse(buf, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="town-exchange-export.xlsx"'
    }
  });
}
