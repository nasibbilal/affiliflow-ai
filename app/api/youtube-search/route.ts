import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { apiKey, query } = await req.json();

    if (!apiKey) {
      return NextResponse.json({ error: "Missing YouTube API Key in Settings." }, { status: 400 });
    }

    if (!query) {
      return NextResponse.json({ error: "Missing search query." }, { status: 400 });
    }

    const res = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=video&key=${apiKey}&maxResults=5`);
    const data = await res.json();

    if (data.error) {
      return NextResponse.json({ error: data.error.message || "Failed to fetch from YouTube API" }, { status: 400 });
    }

    return NextResponse.json({ items: data.items });
  } catch (error: any) {
    console.error("YouTube API Error:", error);
    return NextResponse.json({ error: error.message || "Failed to search YouTube" }, { status: 500 });
  }
}
