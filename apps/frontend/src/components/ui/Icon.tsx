import {
  Activity,
  Bell,
  Calendar,
  Coins,
  Cpu,
  CreditCard,
  HardDrive,
  History,
  LayoutDashboard,
  LayoutTemplate,
  Layers,
  Mail,
  MessageSquare,
  Package,
  Percent,
  Receipt,
  Settings,
  ShoppingBag,
  SquareStack,
  Ticket,
  Trash,
  Users,
  Wallet,
  type LucideProps,
} from "lucide-react";

/** The icons that data can name. Importing all of them adds 170 kB to a page. */
const ICONS = {
  activity: Activity,
  bell: Bell,
  calendar: Calendar,
  coins: Coins,
  cpu: Cpu,
  "credit-card": CreditCard,
  "hard-drive": HardDrive,
  history: History,
  "layout-dashboard": LayoutDashboard,
  "layout-template": LayoutTemplate,
  layers: Layers,
  mail: Mail,
  "message-square": MessageSquare,
  package: Package,
  percent: Percent,
  receipt: Receipt,
  settings: Settings,
  "shopping-bag": ShoppingBag,
  "square-stack": SquareStack,
  ticket: Ticket,
  trash: Trash,
  users: Users,
  wallet: Wallet,
};

export type TIconName = keyof typeof ICONS;

const Icon = ({ name, ...props }: LucideProps & { name: TIconName }) => {
  const LucideIcon = ICONS[name];
  return <LucideIcon {...props} />;
};

export default Icon;
