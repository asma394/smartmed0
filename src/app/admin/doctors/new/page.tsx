
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import AddDoctorForm from "./AddDoctorForm";

export default async function AddDoctorPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  if (session.user.role !== "admin") {
    redirect("/login");
  }

  return <AddDoctorForm />;
}
