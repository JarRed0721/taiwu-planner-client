import Image from "next/image";
import { skillIconSrc } from "@/app/game/skillIcons";
import { ELEMENT_COLORS } from "@/app/i18n/gameTerms";

type Props = {
  itemId: string;
  name: string;
  element?: string;
  size?: number;
};

export default function ItemIcon({ itemId, name, element, size = 48 }: Props) {
  const src = skillIconSrc(itemId);
  const background = (element && ELEMENT_COLORS[element]) || "#4b5563";
  const inner = Math.round(size * 0.82);

  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-lg"
      style={{ width: size, height: size, backgroundColor: background }}
      aria-hidden="true"
    >
      {src ? (
        <Image src={src} alt="" width={inner} height={inner} unoptimized className="object-contain" />
      ) : (
        <span className="font-bold text-white" style={{ fontSize: size * 0.45 }}>
          {name.charAt(0)}
        </span>
      )}
    </span>
  );
}
