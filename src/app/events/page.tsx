import Header from "@/components/header";
import { SCHOOL_EVENTS } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Image from "next/image";
import { Calendar, Clock, MapPin } from "lucide-react";
import { BackButton } from "@/components/back-button";

export default function EventsPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 container mx-auto py-8 px-4">
        <BackButton />
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold font-headline tracking-tight">
            Sự kiện sắp tới
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Đừng bỏ lỡ những hoạt động hấp dẫn của trường.
          </p>
        </div>

        <div className="space-y-8">
          {SCHOOL_EVENTS.map((event) => (
            <Card key={event.id} className="w-full overflow-hidden transition-all duration-300 hover:shadow-xl md:flex">
              <div className="relative md:w-1/3 h-64 md:h-auto">
                 <Image
                  src={event.imageUrl}
                  alt={event.title}
                  fill
                  style={{ objectFit: 'cover' }}
                  data-ai-hint={event.imageHint}
                  className="transition-transform duration-300 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              </div>
              <div className="md:w-2/3 flex flex-col justify-center">
                <CardHeader>
                  <CardTitle className="font-headline text-2xl">{event.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <CardDescription className="text-base">{event.description}</CardDescription>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center">
                      <Calendar className="mr-2 h-5 w-5 text-primary" />
                      <span>{new Date(event.date).toLocaleDateString('vi-VN')}</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="mr-2 h-5 w-5 text-primary" />
                      <span>{event.time}</span>
                    </div>
                    <div className="flex items-center">
                      <MapPin className="mr-2 h-5 w-5 text-primary" />
                      <span>{event.location}</span>
                    </div>
                  </div>
                </CardContent>
              </div>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
