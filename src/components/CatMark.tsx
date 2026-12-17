import type { CategoryNode } from "@/lib/catalog";
import { resolveImage } from "@/lib/images";
import {
  Baby,
  Brush,
  Car,
  Gift,
  Layers,
  LayoutGrid,
  PawPrint,
  Shirt,
  SoapDispenserDroplet,
  Sparkles,
  SprayCan,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";

const strokeWidth = 2;

const departments: Record<number, LucideIcon> = {
  34: Baby,
  93: SoapDispenserDroplet,
  94: Sparkles,
  95: SprayCan,
  96: Shirt,
  97: Brush,
  98: Layers,
  99: UtensilsCrossed,
  100: PawPrint,
  101: Car,
  102: Gift,
};

export function CatMark({ id, size = 28 }: { id: number; size?: number }) {
  const Glyph = departments[id] || LayoutGrid;
  return <Glyph size={size} strokeWidth={strokeWidth} aria-hidden />;
}

export function CategoryThumb({
  category,
  size = 28,
}: {
  category: Pick<CategoryNode, "id" | "rootId" | "imageUrl" | "imageWidth" | "imageHeight">;
  size?: number;
}) {
  if (category.imageUrl) {
    return (
      <img
        src={resolveImage({ imageUrl: category.imageUrl })}
        alt=""
        width={category.imageWidth || undefined}
        height={category.imageHeight || undefined}
      />
    );
  }
  return <CatMark id={category.rootId || category.id} size={size} />;
}
