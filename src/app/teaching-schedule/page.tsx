
"use client";

import { useState } from "react";
import Header from "@/components/header";
import { TEACHING_SCHEDULE } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Clock, BookOpen, MapPin, Users } from "lucide-react";
import { BackButton } from "@/components/back-button";

export default function TeachingSchedulePage() {
  const days = Object.keys(TEACHING_SCHEDULE);
  const [selectedDay, setSelectedDay] = useState(days[0]);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 container mx-auto py-8 px-4">
        <BackButton />
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold font-headline tracking-tight">
            Lịch giảng dạy
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Thời khóa biểu cá nhân của bạn trong tuần.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Thời khóa biểu tuần</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={selectedDay} onValueChange={setSelectedDay} className="w-full">
              <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 md:grid-cols-6">
                {days.map((day) => (
                  <TabsTrigger key={day} value={day}>{day}</TabsTrigger>
                ))}
              </TabsList>
              {days.map((day) => (
                <TabsContent key={day} value={day}>
                  <Card className="mt-4">
                    <CardContent className="p-0">
                      <div className="overflow-x-auto">
                        <Table className="min-w-full">
                          <TableHeader>
                            <TableRow>
                              <TableHead className="w-[150px]">
                                <Clock className="hidden h-4 w-4 mr-2 md:inline-block" />Thời gian
                              </TableHead>
                              <TableHead>
                                <Users className="hidden h-4 w-4 mr-2 md:inline-block" />Lớp
                              </TableHead>
                              <TableHead>
                                <BookOpen className="hidden h-4 w-4 mr-2 md:inline-block" />Môn học
                              </TableHead>
                              <TableHead>
                                <MapPin className="hidden h-4 w-4 mr-2 md:inline-block" />Phòng
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {TEACHING_SCHEDULE[day].length > 0 ? (
                              TEACHING_SCHEDULE[day].map((item, index) => (
                                <TableRow key={index}>
                                  <TableCell className="font-medium">{item.time}</TableCell>
                                  <TableCell>{item.class}</TableCell>
                                  <TableCell>{item.subject}</TableCell>
                                  <TableCell>{item.room}</TableCell>
                                </TableRow>
                              ))
                            ) : (
                              <TableRow>
                                <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                                  Không có tiết học nào.
                                </TableCell>
                              </TableRow>
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
