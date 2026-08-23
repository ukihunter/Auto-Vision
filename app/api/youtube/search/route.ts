import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams.get("q")?.trim();

    if (!query) {
      return NextResponse.json(
        { message: "Search query is required" },
        { status: 400 },
      );
    }

    const apiKey = process.env.YOUTUBE_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { message: "YouTube API key is not configured" },
        { status: 500 },
      );
    }

    const params = new URLSearchParams({
      part: "snippet",
      q: query,
      type: "video",
      maxResults: "1",
      order: "relevance",
      key: apiKey,
    });

    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/search?${params.toString()}`,
      {
        cache: "no-store",
      },
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("YouTube API error:", data);

      return NextResponse.json(
        {
          message: data?.error?.message || "YouTube search failed",
        },
        { status: response.status },
      );
    }

    const video = data?.items?.[0];

    if (!video?.id?.videoId) {
      return NextResponse.json({
        video: null,
      });
    }

    return NextResponse.json({
      video: {
        id: video.id.videoId,
        title: video.snippet.title,
        thumbnail: video.snippet.thumbnails?.high?.url,
        channelTitle: video.snippet.channelTitle,
      },
    });
  } catch (error) {
    console.error("YouTube search error:", error);

    return NextResponse.json(
      { message: "Failed to search YouTube" },
      { status: 500 },
    );
  }
}
