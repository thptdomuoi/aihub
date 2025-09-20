'use client';

import { useState, useEffect, useRef } from 'react';
import Header from '@/components/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal, CheckCircle, XCircle } from 'lucide-react';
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

interface QuizQuestion {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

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
  
  // State cho bài tập
  const [quiz, setQuiz] = useState<QuizQuestion[] | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; explanation: string } | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);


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
      setStatus({ type: 'success', message: 'Mô hình AI đã sẵn sàng. Hãy đặt câu hỏi hoặc tạo bài tập!' });
      
      // --- Khởi tạo Marked và KaTeX ---
      const marked = new Marked();
      const renderer = new marked.Renderer();

      renderer.code = (code, lang) => {
        if (lang === 'math') {
          try {
            return `<p>${katex.renderToString(code, { throwOnError: false, displayMode: true })}</p>`;
          } catch (e) {
            console.error('KaTeX rendering error (display mode):', e);
            return `<pre><code>${code}</code></pre>`;
          }
        }
        return `<pre><code class="language-${lang}">${code}</code></pre>`;
      };
      
       renderer.codespan = (code) => {
        if (code.startsWith('$') && code.endsWith('$')) {
            const math = code.substring(1, code.length - 1);
             try {
                return katex.renderToString(math, { throwOnError: false, displayMode: false });
            } catch (e) {
                console.error('KaTeX rendering error (inline mode):', e);
                return `<code>${code}</code>`
            }
        }
        return `<code>${code}</code>`
      };
      
      marked.setOptions({ renderer });
      markedRef.current = marked;

    } catch (e: any) {
      console.error('Lỗi khi khởi tạo:', e);
      setStatus({ type: 'error', message: `Lỗi khởi tạo: ${e.message}` });
    }
  }, []);

  const clearState = () => {
    setResponse('');
    setQuiz(null);
    setCurrentQuestionIndex(null);
    setScore(0);
    setFeedback(null);
    setSelectedOption(null);
  }

  const callGemini = async (currentPrompt: string) => {
    if (!modelRef.current) {
      setStatus({ type: 'error', message: 'Mô hình AI chưa được khởi tạo.' });
      return null;
    }
    
    setIsLoading(true);
    clearState();
    setStatus({ type: 'info', message: 'Đang gửi yêu cầu đến Gemini...' });

    try {
      const result = await modelRef.current.generateContent(currentPrompt);
      const res = result.response;
      return res.text();
    } catch (error: any) {
      console.error('Lỗi khi gọi Gemini API:', error);
      setResponse(`Lỗi: ${error.message}. Vui lòng kiểm tra Console (F12) để biết thêm chi tiết.`);
      setStatus({ type: 'error', message: `Lỗi khi gọi Gemini API: ${error.message}` });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const handleStandardSubmit = async () => {
    if (!prompt.trim()) {
      setStatus({ type: 'error', message: 'Vui lòng nhập câu hỏi của bạn.' });
      return;
    }
    const text = await callGemini(prompt);
    if (text) {
      if (markedRef.current) {
         try {
            const html = await markedRef.current.parse(text);
            setResponse(html);
         } catch (parseError) {
            console.error("Lỗi khi parse Markdown:", parseError);
            setResponse(text); 
         }
      } else {
         setResponse(text);
      }
      setStatus({ type: 'success', message: 'Đã nhận phản hồi từ Gemini.' });
    }
  };

  const handleCreateQuiz = async () => {
    const quizPrompt = `You are an expert history teacher. Create a multiple-choice quiz with 2 questions about Vietnamese history. 
    You MUST wrap your entire response in a 'json' markdown code block. 
    The structure MUST be a valid JSON array of objects. Each object must have "question", "options" (an array of 4 strings), "answer" (the full correct option text), and "explanation".
    Example: \`\`\`json
[
  {
    "question": "Vị vua nào đã dời đô từ Hoa Lư về thành Đại La và đổi tên thành Thăng Long?",
    "options": ["Lý Thái Tổ", "Trần Thái Tông", "Lê Lợi", "Ngô Quyền"],
    "answer": "Lý Thái Tổ",
    "explanation": "Năm 1010, vua Lý Thái Tổ đã quyết định dời đô từ Hoa Lư (Ninh Bình) về thành Đại La và đổi tên thành Thăng Long (Hà Nội ngày nay)."
  }
]
\`\`\``;
    
    const text = await callGemini(quizPrompt);
    if (text) {
       try {
            const jsonRegex = /```json\s*([\s\S]*?)\s*```/;
            const match = text.match(jsonRegex);
            if (!match || !match[1]) {
                throw new Error("AI không trả về định dạng JSON hợp lệ.");
            }
            const quizData = JSON.parse(match[1]);
            setQuiz(quizData);
            setCurrentQuestionIndex(0);
            setStatus({ type: 'success', message: 'Đã tạo bài tập thành công. Hãy bắt đầu!' });
       } catch (error: any) {
            console.error("Lỗi khi xử lý dữ liệu bài tập:", error);
            setResponse(text); // Hiển thị text gốc nếu không parse được
            setStatus({ type: 'error', message: `Không thể tạo bài tập: ${error.message}` });
       }
    }
  };

  const handleAnswer = (option: string) => {
    if (quiz && currentQuestionIndex !== null) {
      const currentQuestion = quiz[currentQuestionIndex];
      const isCorrect = option === currentQuestion.answer;
      setSelectedOption(option);
      setFeedback({ isCorrect, explanation: currentQuestion.explanation });
      if (isCorrect) {
        setScore(prev => prev + 1);
      }
    }
  };

  const handleNextQuestion = () => {
    if (quiz && currentQuestionIndex !== null && currentQuestionIndex < quiz.length - 1) {
      setCurrentQuestionIndex(prev => prev! + 1);
      setFeedback(null);
      setSelectedOption(null);
    } else {
      // Kết thúc bài tập
      setCurrentQuestionIndex(quiz ? quiz.length : null);
    }
  };

  const getStatusVariant = (): 'default' | 'destructive' => {
    if (status.type === 'error') return 'destructive';
    return 'default';
  };
  
  const renderQuizContent = () => {
    if (quiz && currentQuestionIndex !== null) {
        // Hoàn thành quiz
        if (currentQuestionIndex >= quiz.length) {
            return (
                <div className="text-center space-y-4">
                    <h3 className="text-2xl font-bold">Hoàn thành!</h3>
                    <p className="text-lg">Điểm của bạn: <span className="font-bold text-primary">{score} / {quiz.length}</span></p>
                    <Button onClick={() => clearState()}>Làm lại từ đầu</Button>
                </div>
            );
        }

        const question = quiz[currentQuestionIndex];
        return (
            <div className="space-y-4">
                <p className="font-semibold text-lg">{currentQuestionIndex + 1}. {question.question}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {question.options.map((option, index) => {
                        const isSelected = selectedOption === option;
                        const isCorrect = question.answer === option;
                        let buttonClass = "";
                        if (feedback) {
                           if (isCorrect) buttonClass = "bg-green-100 border-green-500 text-green-800 hover:bg-green-200";
                           else if (isSelected && !isCorrect) buttonClass = "bg-red-100 border-red-500 text-red-800 hover:bg-red-200";
                        }
                        return (
                            <Button 
                                key={index} 
                                variant="outline" 
                                className={`h-auto text-wrap justify-start ${buttonClass}`}
                                onClick={() => handleAnswer(option)}
                                disabled={!!feedback}
                            >
                                {option}
                            </Button>
                        )
                    })}
                </div>
                {feedback && (
                    <div className={`p-4 rounded-md ${feedback.isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        <div className="flex items-center gap-2">
                           {feedback.isCorrect ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                           <p className="font-bold">{feedback.isCorrect ? "Chính xác!" : "Chưa đúng."}</p>
                        </div>
                        <p className="mt-2 text-sm">{feedback.explanation}</p>
                        <Button className="mt-4 w-full" onClick={handleNextQuestion}>
                           {currentQuestionIndex === quiz.length - 1 ? "Xem kết quả" : "Câu tiếp theo"}
                        </Button>
                    </div>
                )}
            </div>
        )
    }
    return null;
  }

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
              Đặt câu hỏi, tạo bài tập, và nhận câu trả lời về mọi thứ liên quan đến trường học.
            </p>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Hỏi đáp & Luyện tập</CardTitle>
              <CardDescription>Nhập câu hỏi và nhấn gửi, hoặc nhấn nút để AI tạo bài tập trắc nghiệm cho bạn.</CardDescription>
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
              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  onClick={handleStandardSubmit}
                  disabled={isLoading}
                  className="w-full text-lg py-6"
                >
                  {isLoading ? 'Đang xử lý...' : 'Gửi câu hỏi'}
                </Button>
                 <Button
                  onClick={handleCreateQuiz}
                  disabled={isLoading}
                  className="w-full text-lg py-6"
                   variant="secondary"
                >
                  {isLoading ? 'Đang xử lý...' : 'Tạo bài tập'}
                </Button>
              </div>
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
                quiz ? renderQuizContent() : 
                (response ? <div dangerouslySetInnerHTML={{ __html: response }} /> : 'Chưa có phản hồi...')
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
