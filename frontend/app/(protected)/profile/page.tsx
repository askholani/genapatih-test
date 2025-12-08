import { ProtectedBreadcrumb } from "../_components/breadcrum";
import { ProfileForm } from "./_components/profile-form";

export default function ProfilePage() {
  return (
    <div className="px-8 mt-4 grid grid-cols-12">
      <div className="flex flex-col space-y-4 py-2 col-span-12">
        <ProtectedBreadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Profile", href: "/profile" },
          ]}
        />
        <ProfileForm />
      </div>
    </div>
  );
}
