import Header from "@/components/header";
import { STUDENT_GRADES } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { GraduationCap } from "lucide-react";
import { BackButton } from "@/components/back-button";

export default function GradesPage() {
  const overallAverage = (
    STUDENT_GRADES.reduce((acc, grade) => acc + grade.average, 0) /
    STUDENT_GRADES.length
  ).toFixed(2);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 container mx-auto py-8 px-4">
        <BackButton />
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold font-headline tracking-tight">
            Bảng điểm học tập
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Kết quả học tập học kỳ 1, năm học 2024-2025.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Học sinh</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">Nguyễn Văn A</div>
                    <p className="text-xs text-muted-foreground">Lớp 12A1</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Điểm trung bình</CardTitle>
                    <GraduationCap className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{overallAverage}</div>
                     <p className="text-xs text-muted-foreground">Học kỳ 1</p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Xếp loại</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">Giỏi</div>
                    <p className="text-xs text-muted-foreground">Học lực</p>
                </CardContent>
            </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Điểm chi tiết</CardTitle>
            <CardDescription>
              Điểm các môn học trong học kỳ.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[200px]">Môn học</TableHead>
                  <TableHead className="text-right">Điểm giữa kỳ</TableHead>
                  <TableHead className="text-right">Điểm cuối kỳ</TableHead>
                  <TableHead className="text-right font-semibold">Điểm trung bình</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {STUDENT_GRADES.map((grade) => (
                  <TableRow key={grade.subject}>
                    <TableCell className="font-medium">{grade.subject}</TableCell>
                    <TableCell className="text-right">{grade.midterm.toFixed(2)}</TableCell>
                    <TableCell className="text-right">{grade.final.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-semibold">{grade.average.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
