import {
  AlertCircle,
  ArrowLeft,
  ArrowUpDown,
  Award,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Database,
  ExternalLink,
  Filter,
  Globe,
  Grid2x2,
  Heart,
  Info,
  Layers,
  List,
  Maximize2,
  Moon,
  PawPrint,
  RefreshCw,
  Ruler,
  Scale,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react-native';

export const iconSizes = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 28,
  xl: 32,
} as const;

export type IconSize = keyof typeof iconSizes;

export const iconMap = {
  explore: PawPrint,
  discover: Compass,
  favorites: Heart,
  settings: Settings,
  search: Search,
  filter: SlidersHorizontal,
  filterFunnel: Filter,
  sort: ArrowUpDown,
  grid: Grid2x2,
  list: List,
  back: ArrowLeft,
  close: X,
  check: Check,
  checkCircle: CheckCircle2,
  chevronRight: ChevronRight,
  chevronDown: ChevronDown,
  refresh: RefreshCw,
  offline: WifiOff,
  info: Info,
  alert: AlertCircle,
  trash: Trash2,
  database: Database,
  layers: Layers,
  globe: Globe,
  award: Award,
  ruler: Ruler,
  scale: Scale,
  clock: Clock,
  camera: Camera,
  book: BookOpen,
  externalLink: ExternalLink,
  share: Share2,
  shield: ShieldCheck,
  expand: Maximize2,
  sun: Sun,
  moon: Moon,
  system: Smartphone,
  sparkle: Sparkles,
} as const;

export type IconName = keyof typeof iconMap;

export interface AppIconProps {
  name: IconName;
  size?: IconSize | number;
  color: string;
  strokeWidth?: number;
  filled?: boolean;
}

export function AppIcon({
  name,
  size = 'sm',
  color,
  strokeWidth = 2,
  filled = false,
}: AppIconProps) {
  const Component = iconMap[name];
  const resolvedSize = typeof size === 'number' ? size : iconSizes[size];
  return (
    <Component
      size={resolvedSize}
      color={color}
      strokeWidth={strokeWidth}
      fill={filled ? color : 'transparent'}
    />
  );
}
