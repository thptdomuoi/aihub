import Header from "@/components/header";
import StaffDirectoryClient from "@/components/staff-directory-client";
import { STAFF_MEMBERS } from "@/lib/data";
import { BackButton } from "@/components/back-button";

export default function StaffDirectoryPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 container mx-auto py-8 px-4">
        <BackButton />
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold font-headline tracking-tight">
            Danh bạ cán bộ - giáo viên
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Thông tin liên hệ của đội ngũ nhân viên và giáo viên nhà trường.
          </p>
        </div>
        
        <StaffDirectoryClient staff={STAFF_MEMBERS} />
      </main>
    </div>
  );
}
