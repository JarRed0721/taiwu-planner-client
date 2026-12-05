import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-8 border-t border-gray-300 bg-white">
      <div className="mx-auto max-w-[96rem] px-4 py-4 text-sm text-gray-600">
        <p>
          <Link href="/privacy" className="underline">Privacy policy</Link>
        </p>
        <p className="mt-1">
          Game data from 太吾百晓册, the in-game encyclopedia of The Scroll of Taiwu (太吾绘卷) by ConchShip Games,
          exported with the TaiwuEncyclopediaExporter mod. Skill icons come from the Taiwu wiki (taiwu.huijiwiki.com)
          and belong to ConchShip Games. This is a non-commercial fan project and is not affiliated
          with ConchShip Games.
        </p>
      </div>
    </footer>
  );
}
