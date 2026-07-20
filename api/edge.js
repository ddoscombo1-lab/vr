// api/edge.js

// 1. Tell Vercel to use the Edge Runtime (Faster, Higher Limits)
export const config = {
  runtime: 'edge',
};

export default async function handler(request) {
  const API_URL = "https://player-backend.restream.io/public/videos/20e758359ddc43c5a4cd9c2eca7a8763?instant=true";

  try {
    // 2. Fetch the fresh token from Restream
    // We must spoof the headers just like in Cloudflare
    const apiResponse = await fetch(API_URL, {
      method: 'GET',
      headers: {
        "Referer": "https://player.restream.io/",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      }
    });

    if (!apiResponse.ok) {
        return new Response("API Error", { status: 502 });
    }

    const data = await apiResponse.json();

    // 3. Extract the URL (Prioritize Backup as we discussed)
    const streamUrl = data.backupVideoUrlHls || data.videoUrlHls || data.videoUrl;

    if (!streamUrl) {
      return new Response("No Stream Found", { status: 404 });
    }

    // 4. THE REDIRECT (302)
    // Send the user to the fresh link.
    // ExoPlayer will follow this and keep your App's headers.
    return Response.redirect(streamUrl, 302);

  } catch (error) {
    return new Response("Internal Server Error: " + error.message, { status: 500 });
  }
}
