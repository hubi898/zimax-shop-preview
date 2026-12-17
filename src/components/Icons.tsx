import SiFacebook from "@icons-pack/react-simple-icons/icons/SiFacebook";
import SiX from "@icons-pack/react-simple-icons/icons/SiX";
import {
  ArrowLeftRight,
  ArrowRight,
  ChevronDown,
  Globe,
  Heart,
  Info,
  Mail,
  MapPin,
  Menu,
  Minus,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  User,
  X,
  type LucideIcon,
} from "lucide-react";

const strokeWidth = 2;

const glyphs: Record<string, LucideIcon> = {
  search: Search,
  heart: Heart,
  cart: ShoppingCart,
  user: User,
  pin: MapPin,
  phone: Phone,
  mail: Mail,
  globe: Globe,
  compare: ArrowLeftRight,
  menu: Menu,
  close: X,
  chevron: ChevronDown,
  plus: Plus,
  minus: Minus,
  info: Info,
  bag: ShoppingBag,
  arrow: ArrowRight,
};

type IconName = keyof typeof glyphs | "facebook" | "x";

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  if (name === "facebook") {
    return <SiFacebook size={size} color="currentColor" title="Facebook" aria-hidden />;
  }
  if (name === "x") {
    return <SiX size={size} color="currentColor" title="X" aria-hidden />;
  }
  const Glyph = glyphs[name];
  return <Glyph size={size} strokeWidth={strokeWidth} absoluteStrokeWidth={false} aria-hidden />;
}
