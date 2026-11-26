import { describe, expect, it } from "vitest";
import { embedUrl, thumbnailUrl } from "@/lib/drills";

describe("video links", () => {
  it("embeds YouTube links", () => {
    expect(embedUrl("https://youtu.be/dQw4w9WgXcQ")).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
    expect(thumbnailUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg");
  });
  it("embeds unlisted Vimeo links with hash", () => {
    expect(embedUrl("https://vimeo.com/123456/abcdef")).toBe("https://player.vimeo.com/video/123456?h=abcdef");
  });
});
