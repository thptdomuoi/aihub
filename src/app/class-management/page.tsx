import Header from "@/components/header";
import ClassManagementClient from "@/components/class-management-client";
import { CLASSES_DATA } from "@/lib/data";
import { BackButton } from "@/components/back-button";

export default function ClassManagementPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 container mx-auto py-8 px-4">
        <BackButton />
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold font-headline tracking-tight">
            Quản lý Lớp học
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Công cụ quản lý thông tin học sinh và kết quả học tập.
          </p>
        </div>
        
        <ClassManagementClient classes={CLASSES_DATA} />
      </main>
    </div>
  );
}
