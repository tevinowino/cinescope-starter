// components/CastShelf.js
//
// Round cast portraits with actor and character names. `cast` comes from getMovie.
import Image from "next/image";

function initialsOf(name) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
}

export default function CastShelf({ cast }) {
  if (cast.length === 0) return null;

  return (
    <section className="mb-10">
      <h2 className="mb-3 text-xl font-bold">Cast &amp; Crew</h2>
      <ul className="no-scrollbar -mx-2 flex gap-6 overflow-x-auto px-2 py-2">
        {cast.map((person) => (
          <li key={person.id} className="w-28 shrink-0 text-center md:w-32">
            <div className="relative mx-auto size-24 overflow-hidden rounded-full bg-neutral-700 md:size-28">
              {person.photoUrl ? (
                <Image src={person.photoUrl} alt="" fill sizes="112px" className="object-cover" />
              ) : (
                <span className="flex h-full items-center justify-center text-2xl font-bold text-gray-300">
                  {initialsOf(person.name)}
                </span>
              )}
            </div>
            <p className="mt-2 text-xs font-medium">{person.name}</p>
            {person.character && <p className="text-xs text-gray-400">{person.character}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
