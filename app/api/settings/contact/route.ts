import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { DEFAULT_CONTACT_SETTINGS, toContactSettings } from "@/lib/contact-settings";
import { whatsappDigits } from "@/lib/format";
import { getAdminAccess, getSupabasePublicClient, getSupabaseServerClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

export async function GET() {
  const { data, error } = await getSupabasePublicClient()
    .from("contact_settings")
    .select("*")
    .eq("id", "contact")
    .maybeSingle();

  if (error) {
    console.error("Error fetching contact settings:", error.message);
    return NextResponse.json({ error: "Could not load contact settings." }, { status: 502 });
  }
  return NextResponse.json(toContactSettings(data));
}

export async function POST(request: Request) {
  // This decides where every client inquiry is sent, so staff only.
  const supabase = await getSupabaseServerClient();
  const access = await getAdminAccess(supabase);
  if (access !== "ok") {
    return NextResponse.json(
      { message: access === "signed-out" ? "Please sign in again." : "Your account does not have staff access." },
      { status: access === "signed-out" ? 401 : 403 }
    );
  }

  const body = await request.json().catch(() => null);
  const number = whatsappDigits(String(body?.whatsapp_number ?? ""));
  const display = String(body?.phone_display ?? "").trim();
  const email = String(body?.email ?? "").trim();

  if (number.length < 8 || number.length > 15) {
    return NextResponse.json({ message: "Enter a full WhatsApp number with its country code." }, { status: 400 });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ message: "Enter a valid email address." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("contact_settings")
    .upsert(
      {
        id: "contact",
        whatsapp_number: number,
        phone_display: display || `+${number}`,
        email: email || DEFAULT_CONTACT_SETTINGS.email,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    )
    .select()
    .single();

  if (error) {
    console.error("Error saving contact settings:", error.message);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  revalidatePath("/", "layout");
  return NextResponse.json(toContactSettings(data));
}
