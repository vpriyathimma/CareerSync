import { redirect } from "next/navigation";
import { TrackerDashboard } from "@/components/tracker-dashboard";
import { getCurrentUser } from "@/lib/auth";
import { listInternships } from "@/lib/store";

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const internships = await listInternships(user.id);

  return <TrackerDashboard userName={user.name} userEmail={user.email} initialInternships={internships} />;
}