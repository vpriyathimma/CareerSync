import { redirect } from "next/navigation";
import { TrackerCreateApplication } from "@/components/tracker-create-application";
import { getCurrentUser } from "@/lib/auth";

export default async function DashboardCreatePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return <TrackerCreateApplication />;
}
