import type { TIconName } from "@/components/ui/Icon";
import type { TItem } from "@/types/route-menu.type";

const roles = ["super-admin", "admin"];

const title = (name: string): TItem => ({ roles, menuType: "title", name });

const page = (icon: TIconName, path: string, name: string): TItem => ({
  roles,
  icon,
  path,
  name,
});

/** The names are the titles of the pages, the paths come after "/admin". */
export const items: TItem[] = [
  { icon: "layout-dashboard", index: true, name: "Dashboard" },

  title("Customers"),
  page("users", "users", "Users"),
  page("wallet", "user-wallets", "User Wallets"),
  page("mail", "contacts", "Contacts"),
  page("message-square", "feature-feedbacks", "Feature Feedbacks"),

  title("Catalog"),
  page("package", "packages", "Packages"),
  page("layers", "package-prices", "Package Prices"),
  page("calendar", "intervals", "Intervals"),
  page("ticket", "coupons", "Coupons"),
  page("layout-template", "features", "Features"),
  page("square-stack", "feature-popups", "Feature Popups"),

  title("Billing"),
  page("credit-card", "payment-methods", "Payment Methods"),
  page("cpu", "ai-models", "AI Models"),
  page("percent", "credits-profits", "Credits Profits"),
  page("settings", "billing-settings", "Billing Settings"),

  title("Activity"),
  page("receipt", "payment-transactions", "Payment Transactions"),
  page("shopping-bag", "package-transactions", "Package Transactions"),
  page("coins", "credits-transactions", "Credits Transactions"),
  page("activity", "credits-usages", "Credits Usages"),
  page("history", "feature-usage-logs", "Feature Usage Logs"),

  title("System"),
  page("bell", "notifications", "Notifications"),
  page("hard-drive", "files", "Files"),
  page("trash", "bin", "Recycle Bin"),
];
