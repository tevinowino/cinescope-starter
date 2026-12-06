// components/VideoShelf.js
//
// A titled row of video thumbnails (16:9) that open the video on YouTube.
// `videos` come from getMovie (`trailers` / `bonusVideos`).
import Image from "next/image";
import { PlayIcon } from "./icons";

export default function VideoShelf({ title, videos }) {
  if (videos.length === 0) return null;

  return (
    <section className="mb-10">
      <h2 className="mb-3 text-xl font-bold">{title}</h2>
      <div className="no-scrollbar -mx-2 flex gap-4 overflow-x-auto px-2 py-2">
        {videos.map((video) => (
          <a
            key={video.key}
            href={video.watchUrl}
            target="_blank"
            rel="noreferrer"
            className="relative block aspect-video w-72 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/10 transition duration-300 hover:scale-[1.03] md:w-80"
          >
            <Image src={video.thumbnailUrl} alt="" fill sizes="320px" className="object-cover" />
            <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent" />
            <p className="absolute bottom-3 left-3 right-3 flex items-center gap-1.5 text-sm font-semibold">
              <PlayIcon className="size-3.5 shrink-0" />
              <span className="line-clamp-2">{video.name}</span>
            </p>
          </a>
        ))}
      </div>
    </section>
  );
}
