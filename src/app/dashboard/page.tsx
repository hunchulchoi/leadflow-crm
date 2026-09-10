import { redirect } from "next/navigation";

/** Legacy dashboard URL kept for bookmarks and the prior navigation target. */
export default function DashboardPage() {
  redirect("/");
}
