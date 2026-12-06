// components/TheatreLayout.js
//
// The series watch layout: player on the left taking two thirds of the width,
// episodes on the right taking the last third and matching the player's height
// (the list scrolls inside it). On narrow screens they stack, player first.
//
// The side column is absolutely positioned inside its grid cell so the player
// alone decides the row height.
export default function TheatreLayout({ player, episodes }) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="min-w-0 lg:col-span-2">{player}</div>
      <aside className="relative min-w-0 lg:min-h-0">
        <div className="lg:absolute lg:inset-0">{episodes}</div>
      </aside>
    </div>
  );
}
