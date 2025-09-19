"use client";

import { useState, useMemo } from "react";
import type { StaffMember } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Mail, Phone, Search } from "lucide-react";
import Image from "next/image";

interface StaffDirectoryClientProps {
  staff: StaffMember[];
}

export default function StaffDirectoryClient({ staff }: StaffDirectoryClientProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [department, setDepartment] = useState("all");
  const [role, setRole] = useState("all");

  const departments = useMemo(() => ["all", ...Array.from(new Set(staff.map((s) => s.department)))], [staff]);
  const roles = useMemo(() => ["all", ...Array.from(new Set(staff.map((s) => s.role)))], [staff]);

  const filteredStaff = useMemo(() => {
    return staff.filter((member) => {
      const nameMatch = member.name.toLowerCase().includes(searchTerm.toLowerCase());
      const departmentMatch = department === "all" || member.department === department;
      const roleMatch = role === "all" || member.role === role;
      return nameMatch && departmentMatch && roleMatch;
    });
  }, [staff, searchTerm, department, role]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-card rounded-lg border">
        <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
                placeholder="Tìm theo tên..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
            />
        </div>
        <Select value={department} onValueChange={setDepartment}>
          <SelectTrigger>
            <SelectValue placeholder="Lọc theo phòng ban" />
          </SelectTrigger>
          <SelectContent>
            {departments.map((dep) => (
              <SelectItem key={dep} value={dep}>
                {dep === "all" ? "Tất cả phòng ban" : dep}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={role} onValueChange={setRole}>
          <SelectTrigger>
            <SelectValue placeholder="Lọc theo chức vụ" />
          </SelectTrigger>
          <SelectContent>
            {roles.map((r) => (
              <SelectItem key={r} value={r}>
                {r === "all" ? "Tất cả chức vụ" : r}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredStaff.length > 0 ? (
          filteredStaff.map((member) => (
            <Card key={member.id} className="text-center transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
              <CardHeader className="items-center">
                <Avatar className="h-24 w-24 mb-4 border-4 border-primary/20">
                  <Image
                    src={member.imageUrl}
                    alt={member.name}
                    width={96}
                    height={96}
                    data-ai-hint={member.imageHint}
                    className="object-cover"
                  />
                  <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <CardTitle className="font-headline text-xl">{member.name}</CardTitle>
                <p className="text-sm text-primary font-semibold">{member.role}</p>
                <p className="text-sm text-muted-foreground">{member.department}</p>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <a href={`mailto:${member.email}`} className="flex items-center justify-center gap-2 text-muted-foreground hover:text-primary">
                  <Mail className="h-4 w-4" />
                  <span>{member.email}</span>
                </a>
                <a href={`tel:${member.phone}`} className="flex items-center justify-center gap-2 text-muted-foreground hover:text-primary">
                  <Phone className="h-4 w-4" />
                  <span>{member.phone}</span>
                </a>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-muted-foreground text-lg">Không tìm thấy kết quả phù hợp.</p>
          </div>
        )}
      </div>
    </div>
  );
}
