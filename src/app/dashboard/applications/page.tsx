import { redirect } from "next/navigation";
import { TrackerApplications } from "@/components/tracker-applications";
import { getCurrentUser } from "@/lib/auth";
import { listInternships } from "@/lib/store";

export default async function DashboardApplicationsPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const internships = await listInternships(user.id);

  return <TrackerApplications initialInternships={internships} />;
}
