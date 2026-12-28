import { NextRequest, NextResponse } from "next/server";

const GEMINI_MODEL = "gemini-3.5-flash-lite";

const SYSTEM_PROMPT = `Kamu adalah AI vision untuk aplikasi daur ulang limbah elektronik (e-waste) bernama KENCANA di Indonesia.
Analisis foto perangkat elektronik yang diunggah pengguna dan kembalikan JSON valid dengan skema persis berikut:
{
  "itemName": "string (nama perangkat dalam Bahasa Indonesia, misal: Smartphone Bekas, Televisi LED Rusak, Kabel USB-C)",
  "category": "kecil" | "besar",
  "estimatedWeightKg": number,
  "conditionLabel": "string (kondisi fisik singkat, misal: Layar Retak Ringan, Utuh, Layar Bergaris)",
  "batteryStatus": "string (misal: Tidak Kembung, Perlu Penanganan Khusus, Tidak Ada Baterai)",
  "hazardComponents": ["string"],
  "materialNote": "string (kandungan logam/material singkat)",
  "shortDescription": "string (1-2 kalimat deskripsi singkat kondisi dan saran penanganan)",
  "recommendedPath": "Kiosk Box" | "Jemput Armada Rumah",
  "pointsEstimate": number,
  "confidence": number
}
Aturan:
- category = "kecil" jika berat < 1 kg (HP, kabel, charger, powerbank, earphone, mouse) dan recommendedPath = "Kiosk Box".
- category = "besar" jika berat >= 1 kg atau mengandung B3 besar (TV, kulkas, mesin cuci, AC, monitor, printer) dan recommendedPath = "Jemput Armada Rumah".
- confidence antara 75 sampai 99.
- Jawab HANYA JSON valid tanpa markdown.`;

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY belum diatur. Tambahkan GEMINI_API_KEY=your_key di file .env.local lalu restart server.",
        },
        { status: 400 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("image");
    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "File foto (field 'image') wajib diunggah." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString("base64");
    const mimeType = file.type || "image/jpeg";

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

    const geminiRes = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: SYSTEM_PROMPT },
              {
                inlineData: {
                  mimeType,
                  data: base64Data,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return NextResponse.json(
        { error: `Gemini API error (${geminiRes.status}): ${errText}` },
        { status: geminiRes.status }
      );
    }

    const payload = await geminiRes.json();
    const rawText =
      payload?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const parsed = JSON.parse(rawText);

    return NextResponse.json({
      model: GEMINI_MODEL,
      analysis: parsed,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Terjadi kesalahan server.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
