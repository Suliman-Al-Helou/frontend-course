import { getIronSessionData } from "@/lib/session";
import { redirect } from "next/navigation";
import StudentLayoutClient from "./StudentLayoutClient";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const session = await getIronSessionData();

  if (!session.token || !session.user) {
    redirect("/login?redirect=/dashboard");
  }
  if (session.user.role === "admin") {
    redirect("/admin");
  }

  // Instructors may access the student dashboard as learners on their own account only; backend policies isolate all data by user ID.
  return <StudentLayoutClient user={session.user}>{children}</StudentLayoutClient>;
}
