import "server-only";
import sanitizeHtml from "sanitize-html";
import { wordpressMediaUrl } from "@/lib/cms/wordpress";

export function sanitizeWordPressContent(content: string) {
  return sanitizeHtml(content, {
    allowedTags: [
      ...sanitizeHtml.defaults.allowedTags,
      "img",
      "video",
      "audio",
      "source",
    ],
    allowedAttributes: {
      a: ["href"],
      img: ["src", "alt", "width", "height", "loading"],
      video: ["controls", "poster", "src", "preload"],
      audio: ["controls", "src", "preload"],
      source: ["src", "type"],
    },
    exclusiveFilter: ({ tag, attribs }) =>
      (tag === "img" || tag === "source") && !attribs.src,
    transformTags: {
      img: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          src: wordpressMediaUrl(attribs.src) ?? "",
          loading: "lazy",
        },
      }),
      video: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          src: wordpressMediaUrl(attribs.src) ?? "",
          poster: wordpressMediaUrl(attribs.poster) ?? "",
        },
      }),
      audio: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, src: wordpressMediaUrl(attribs.src) ?? "" },
      }),
      source: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, src: wordpressMediaUrl(attribs.src) ?? "" },
      }),
    },
    allowProtocolRelative: false,
  });
}
