'use client';

import { useState, useEffect, useRef } from 'react';
import Header from '@/components/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import { BackButton } from '@/components/back-button';
import { Skeleton } from '@/components/ui/skeleton';
import { Marked } from 'marked';
import katex from 'katex';


// Firebase Imports
import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAI, getGenerativeModel, GoogleAIBackend, type GenerativeModel } from 'firebase/ai';

const firebaseConfig = {
  apiKey: "AIzaSyDBeliQXZDzIOyVVfnKdoKi-yTMgt33its",
  authDomain: "test-f9b86.firebaseapp.com",
  projectId: "test-f9b86",
  storageBucket: "test-f9b86.firebasestorage.app",
  messagingSenderId: "853017830675",
  appId: "1:853017830675:web:b56ebdccc9219c596ba6e6"
};

type StatusType = 'info' | 'success' | 'error';

export default function ChatbotPage() {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [status, setStatus] = useState<{ type: StatusType; message: string }>({
    type: 'info',
    message: 'Đang khởi tạo...',
  });
  const [isLoading, setIsLoading] = useState(false);
  const modelRef = useRef<GenerativeModel | null>(null);
  const appRef = useRef<FirebaseApp | null>(null);
  const markedRef = useRef<Marked | null>(null);

  useEffect(() => {
    try {
      // --- Khởi tạo Firebase và Model ---
      if (!appRef.current) {
        appRef.current = initializeApp(firebaseConfig);
        console.log('Firebase App initialized!');
      }
      const ai = getAI(appRef.current, { backend: new GoogleAIBackend() });
      modelRef.current = getGenerativeModel(ai, { model: 'gemini-1.5-flash-latest' });
      console.log("Generative Model instance created!");
      setStatus({ type: 'success', message: 'Mô hình AI đã sẵn sàng. Hãy đặt câu hỏi cho tôi!' });
      
      // --- Khởi tạo Marked và KaTeX ---
      const marked = new Marked();
      const renderer = new marked.Renderer();

      // Ghi đè renderer cho các khối mã (để xử lý math block)
      renderer.code = (code, lang) => {
        if (lang === 'math') {
          try {
            return `<p>${katex.renderToString(code, { throwOnError: false, displayMode: true })}</p>`;
          } catch (e) {
            console.error('KaTeX rendering error (display mode):', e);
            return `<pre><code>${code}</code></pre>`;
          }
        }
        // Giữ nguyên cho các ngôn ngữ lập trình khác
        return `<pre><code class="language-${lang}">${code}</code></pre>`;
      };
      
      // Ghi đè renderer cho mã inline (để xử lý math inline)
       renderer.codespan = (code) => {
        // Kiểm tra xem có phải là công thức toán học inline không ($...$)
        if (code.startsWith('$') && code.endsWith('$')) {
            const math = code.substring(1, code.length - 1);
             try {
                return katex.renderToString(math, { throwOnError: false, displayMode: false });
            } catch (e) {
                console.error('KaTeX rendering error (inline mode):', e);
                return `<code>${code}</code>`
            }
        }
        // Mặc định là mã inline thông thường
        return `<code>${code}</code>`
      };
      
      marked.setOptions({ renderer });
      markedRef.current = marked;

    } catch (e: any) {
      console.error('Lỗi khi khởi tạo:', e);
      setStatus({ type: 'error', message: `Lỗi khởi tạo: ${e.message}` });
    }
  }, []);

  const handleSubmit = async () => {
    if (!modelRef.current) {
      setStatus({ type: 'error', message: 'Mô hình AI chưa được khởi tạo.' });
      return;
    }
    if (!prompt.trim()) {
      setStatus({ type: 'error', message: 'Vui lòng nhập câu hỏi của bạn.' });
      return;
    }

    setIsLoading(true);
    setResponse('');
    setStatus({ type: 'info', message: 'Đang gửi yêu cầu đến Gemini...' });

    try {
      const result = await modelRef.current.generateContent(prompt);
      const res = result.response;
      const text = res.text();
      
      if (markedRef.current) {
         // Thêm try-catch để đảm bảo quá trình parse không làm crash app
         try {
            const html = await markedRef.current.parse(text);
            setResponse(html);
         } catch (parseError) {
            console.error("Lỗi khi parse Markdown:", parseError);
            setResponse(text); // Nếu lỗi, hiển thị text thuần
         }
      } else {
         setResponse(text);
      }

      setStatus({ type: 'success', message: 'Đã nhận phản hồi từ Gemini.' });
    } catch (error: any) {
      console.error('Lỗi khi gọi Gemini API:', error);
      setResponse(`Lỗi: ${error.message}. Vui lòng kiểm tra Console (F12) để biết thêm chi tiết.`);
      setStatus({ type: 'error', message: `Lỗi khi gọi Gemini API: ${error.message}` });
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusVariant = (): 'default' | 'destructive' => {
    if (status.type === 'error') return 'destructive';
    return 'default';
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 container mx-auto py-8 px-4">
        <BackButton />
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold font-headline tracking-tight">
              Trợ lý AI
            </h1>
            <p className="mt-2 text-lg text-muted-foreground">
              Đặt câu hỏi và nhận câu trả lời về mọi thứ liên quan đến trường học.
            </p>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Hỏi đáp</CardTitle>
              <CardDescription>Nhập câu hỏi của bạn vào ô bên dưới và nhấn gửi. Để hiển thị công thức, hãy dùng cú pháp Markdown, ví dụ: $E=mc^2$ cho công thức inline.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                id="promptInput"
                rows={4}
                placeholder="Ví dụ: Lịch sử của trường THPT Đỗ Mười? hoặc 'Giải thích công thức $E=mc^2$'"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={isLoading}
                className="text-base"
              />
              <Button
                onClick={handleSubmit}
                disabled={isLoading}
                className="w-full text-lg py-6"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-foreground mr-3"></div>
                    Đang xử lý...
                  </>
                ) : (
                  'Gửi câu hỏi'
                )}
              </Button>
            </CardContent>
          </Card>

          {status.message && (
             <Alert variant={getStatusVariant()} className="mb-6">
                <Terminal className="h-4 w-4" />
                <AlertTitle>Trạng thái</AlertTitle>
                <AlertDescription>{status.message}</AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Phản hồi từ Gemini</CardTitle>
            </CardHeader>
            <CardContent className="min-h-[120px] text-base prose dark:prose-invert max-w-none">
              {isLoading ? (
                 <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                </div>
              ) : (
                response ? <div dangerouslySetInnerHTML={{ __html: response }} /> : 'Chưa có phản hồi...'
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
