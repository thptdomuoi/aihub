"use client";

import { useState, useMemo } from "react";
import type { ClassData, StudentInClass } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, BarChart, Smile, Meh, Frown, FilePenLine, Trash2 } from "lucide-react";

interface ClassManagementClientProps {
  classes: ClassData[];
}

export default function ClassManagementClient({ classes }: ClassManagementClientProps) {
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || "");

  const selectedClass = useMemo(() => {
    return classes.find((c) => c.id === selectedClassId);
  }, [classes, selectedClassId]);

  const classStats = useMemo(() => {
    if (!selectedClass) return { average: 0, good: 0, fair: 0, poor: 0 };
    const totalScore = selectedClass.students.reduce((acc, s) => acc + s.averageScore, 0);
    const average = totalScore / selectedClass.students.length || 0;
    const good = selectedClass.students.filter(s => s.conduct === 'Tốt').length;
    const fair = selectedClass.students.filter(s => s.conduct === 'Khá').length;
    const poor = selectedClass.students.filter(s => s.conduct === 'Trung bình').length;
    return {
      average: parseFloat(average.toFixed(2)),
      good,
      fair,
      poor
    };
  }, [selectedClass]);

  const getConductBadge = (conduct: StudentInClass['conduct']) => {
    switch (conduct) {
      case 'Tốt':
        return <Badge variant="default" className="bg-green-500">Tốt</Badge>;
      case 'Khá':
        return <Badge variant="secondary">Khá</Badge>;
      case 'Trung bình':
        return <Badge variant="destructive">Trung bình</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Chọn lớp học</CardTitle>
            <Select value={selectedClassId} onValueChange={setSelectedClassId}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Chọn lớp" />
              </SelectTrigger>
              <SelectContent>
                {classes.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
      </Card>

      {selectedClass && (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Sĩ số</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{selectedClass.totalStudents}</div>
                <p className="text-xs text-muted-foreground">học sinh</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">ĐTB cả lớp</CardTitle>
                <BarChart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{classStats.average}</div>
                <p className="text-xs text-muted-foreground">học kỳ 1</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Hạnh kiểm</CardTitle>
                <Smile className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                    <div className="text-center">
                        <div className="text-lg font-bold">{classStats.good}</div>
                        <p className="text-xs text-muted-foreground">Tốt</p>
                    </div>
                     <div className="text-center">
                        <div className="text-lg font-bold">{classStats.fair}</div>
                        <p className="text-xs text-muted-foreground">Khá</p>
                    </div>
                     <div className="text-center">
                        <div className="text-lg font-bold">{classStats.poor}</div>
                        <p className="text-xs text-muted-foreground">TB</p>
                    </div>
                </div>
              </CardContent>
            </Card>
            <Card>
               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">GVCN</CardTitle>
                 <User className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
               <CardContent>
                <div className="text-2xl font-bold">{selectedClass.teacher}</div>
                <p className="text-xs text-muted-foreground">Giáo viên chủ nhiệm</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Danh sách học sinh lớp {selectedClass.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>STT</TableHead>
                    <TableHead>Họ và Tên</TableHead>
                    <TableHead>Giới tính</TableHead>
                    <TableHead>Ngày sinh</TableHead>
                    <TableHead className="text-right">ĐTB</TableHead>
                    <TableHead className="text-center">Hạnh kiểm</TableHead>
                    <TableHead className="text-center">Hành động</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedClass.students.map((student, index) => (
                    <TableRow key={student.id}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell className="font-medium">{student.name}</TableCell>
                      <TableCell>{student.gender}</TableCell>
                      <TableCell>{student.dob}</TableCell>
                      <TableCell className="text-right">{student.averageScore.toFixed(2)}</TableCell>
                      <TableCell className="text-center">{getConductBadge(student.conduct)}</TableCell>
                      <TableCell className="text-center">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <FilePenLine className="h-4 w-4" />
                        </Button>
                         <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
