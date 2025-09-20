import Header from "@/components/header";
import { NEWS_ARTICLES } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { ArrowRight, Calendar } from "lucide-react";
import { BackButton } from "@/components/back-button";

export default function NewsPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 container mx-auto py-8 px-4">
        <BackButton />
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold font-headline tracking-tight">
            Tin tức nhà trường
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Cập nhật những thông tin và hoạt động mới nhất.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {NEWS_ARTICLES.map((article) => (
            <Card key={article.id} className="flex flex-col overflow-hidden transform transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
              <div className="relative h-48 w-full">
                <Image
                  src={article.imageUrl}
                  alt={article.title}
                  fill
                  style={{ objectFit: 'cover' }}
                  data-ai-hint={article.imageHint}
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>
              <CardHeader>
                <CardTitle className="font-headline text-xl leading-snug">{article.title}</CardTitle>
                <div className="flex items-center text-sm text-muted-foreground pt-2">
                  <Calendar className="mr-2 h-4 w-4" />
                  <span>{new Date(article.date).toLocaleDateString('vi-VN')}</span>
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-muted-foreground">{article.excerpt}</p>
              </CardContent>
              <CardFooter>
                <Button variant="ghost" className="text-primary hover:text-primary">
                  Đọc thêm <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
