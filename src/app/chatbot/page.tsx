'use client';

import { useState, useEffect, useRef } from 'react';
import Header from '@/components/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal, CheckCircle, XCircle, User, Bot, Send, Route, BookOpen, FilePlus2, Paperclip, X, File as FileIcon } from 'lucide-react';
import { BackButton } from '@/components/back-button';
import { Marked, type MarkedOptions } from 'marked';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAI, getGenerativeModel, GoogleAIBackend, type GenerativeModel, type ChatSession, type GenerateContentResult, type Part, type GenerateContentStreamResult } from 'firebase/ai';
import { ScrollArea } from '@/components/ui/scroll-area';
import type * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import Image from 'next/image';
import { useToast } from "@/hooks/use-toast";


const firebaseConfig = {
  apiKey: "AIzaSyDBeliQXZDzIOyVVfnKdoKi-yTMgt33its",
  authDomain: "test-f9b86.firebaseapp.com",
  projectId: "test-f9b86",
  storageBucket: "test-f9b86.firebasestorage.app",
  messagingSenderId: "853017830675",
  appId: "1:853017830675:web:b56ebdccc9219c596ba6e6"
};

type StatusType = 'info' | 'success' | 'error';
type ChatRole = 'user' | 'model';
type Difficulty = 'Dễ' | 'Trung bình' | 'Khó';
type ViewType = 'chat' | 'exercise' | 'learning_path';
type PathLength = 'Tóm tắt (3-4 bước)' | 'Tiêu chuẩn (5-6 bước)' | 'Chi tiết (7-9 bước)';
type LearnerLevel = 'Người mới bắt đầu' | 'Người có kiến thức cơ bản' | 'Người muốn tìm hiểu nâng cao';
type ExerciseType = 'multiple_choice' | 'essay';

interface FileAttachment {
  dataUrl: string;
  mimeType: string;
  name: string;
}

interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  attachment?: FileAttachment;
}

interface QuizQuestion {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

interface EssayQuestion {
  question: string;
  answer: string;
}

type ExerciseContent = QuizQuestion[] | EssayQuestion;

interface LearningPath {
  topic: string;
  steps: string[];
}

interface LessonContent {
  [step: string]: {
    isLoading: boolean;
    content: string;
  };
}

export default function ChatbotPage() {
  const [prompt, setPrompt] = useState('');
  const [status, setStatus] = useState<{ type: StatusType; message: string }>({
    type: 'info',
    message: 'Đang khởi tạo...',
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  
  const [currentView, setCurrentView] = useState<ViewType>('chat');
  
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const chatSessionRef = useRef<ChatSession | null>(null);

  // Exercise State
  const [exercise, setExercise] = useState<ExerciseContent | null>(null);
  const [exerciseType, setExerciseType] = useState<ExerciseType>('multiple_choice');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; explanation: string } | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswerVisible, setIsAnswerVisible] = useState(false);

  // Learning Path State
  const [learningPath, setLearningPath] = useState<LearningPath | null>(null);
  const [lessonContents, setLessonContents] = useState<LessonContent>({});

  // Modals State
  const [isExerciseOptionsModalOpen, setIsExerciseOptionsModalOpen] = useState(false);
  const [isLearningPathModalOpen, setIsLearningPathModalOpen] = useState(false);
  
  // Exercise Options
  const [numQuestions, setNumQuestions] = useState<number>(3);
  const [difficulty, setDifficulty] = useState<Difficulty>('Trung bình');
  const [exerciseTopic, setExerciseTopic] = useState('');

  // Path Options
  const [pathTopic, setPathTopic] = useState('');
  const [pathLength, setPathLength] = useState<PathLength>('Tiêu chuẩn (5-6 bước)');
  const [learnerLevel, setLearnerLevel] = useState<LearnerLevel>('Người có kiến thức cơ bản');
  
  // File Attachment State
  const [fileAttachment, setFileAttachment] = useState<FileAttachment | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);


  const modelRef = useRef<GenerativeModel | null>(null);
  const appRef = useRef<FirebaseApp | null>(null);
  const markedRef = useRef<Marked | null>(null);
  const scrollAreaRef = useRef<ScrollAreaPrimitive.ScrollAreaElement>(null);
  
  const processKatex = (html: string): string => {
    html = String(html);
    // Process display mode math $$...$$
    html = html.replace(/\$\$([\s\S]*?)\$\$/g, (match, math) => {
        try {
            return katex.renderToString(math, { throwOnError: false, displayMode: true });
        } catch (e) {
            return match; // Return original if error
        }
    });

    // Process inline mode math $...$
    html = html.replace(/\$([^$]+?)\$/g, (match, math) => {
        try {
            return katex.renderToString(math, { throwOnError: false, displayMode: false });
        } catch (e) {
            return match; // Return original if error
        }
    });

    return html;
  };


  useEffect(() => {
    try {
      if (!appRef.current) {
        appRef.current = initializeApp(firebaseConfig);
      }
      const ai = getAI(appRef.current, { backend: new GoogleAIBackend() });
      const model = getGenerativeModel(ai, { model: 'gemini-1.5-flash-preview-0514' });
      modelRef.current = model;
      chatSessionRef.current = model.startChat();
      
      setStatus({ type: 'success', message: 'Mô hình AI đã sẵn sàng. Hãy bắt đầu cuộc trò chuyện hoặc tạo bài tập!' });
      
      const marked = new Marked();
      markedRef.current = marked;
    } catch (e: any) {
      console.error('Lỗi khi khởi tạo:', e);
      setStatus({ type: 'error', message: `Lỗi khởi tạo: ${e.message}` });
    }
  }, []);

  const scrollToBottom = () => {
     if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (viewport) {
          viewport.scrollTo({
              top: viewport.scrollHeight,
              behavior: 'smooth',
          });
      }
    }
  }

  useEffect(() => {
    // Only auto-scroll to bottom while AI is responding
    if (isLoading) {
      scrollToBottom();
    }
  }, [chatHistory, isLoading]);


  const clearExerciseState = () => {
    setExercise(null);
    setCurrentQuestionIndex(null);
    setScore(0);
    setFeedback(null);
    setSelectedOption(null);
    setIsAnswerVisible(false);
  };
  
  const clearLearningPathState = () => {
    setLearningPath(null);
    setLessonContents({});
  };

  const clearChatState = () => {
    setChatHistory([]);
     if (modelRef.current) {
        chatSessionRef.current = modelRef.current.startChat();
    }
  }
  
  const handleNewSession = () => {
      clearChatState();
      clearExerciseState();
      clearLearningPathState();
      setCurrentView('chat');
  }

  const handleReturnToChat = () => {
    clearExerciseState();
    clearLearningPathState();
    setCurrentView('chat');
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check file size (e.g., 4MB limit for Gemini)
    if (file.size > 4 * 1024 * 1024) {
      toast({
        variant: "destructive",
        title: "Tệp quá lớn",
        description: "Vui lòng chọn tệp có dung lượng nhỏ hơn 4MB.",
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFileAttachment({
        dataUrl: reader.result as string,
        mimeType: file.type,
        name: file.name,
      });
    };
    reader.readAsDataURL(file);
    // Reset file input to allow re-uploading the same file
    event.target.value = "";
  };


  const handleStandardSubmit = async () => {
    if ((!prompt.trim() && !fileAttachment) || isLoading) return;
  
    setCurrentView('chat');
    clearExerciseState();
    clearLearningPathState();
    setIsLoading(true);
    
    const currentPrompt = prompt;
    const currentAttachment = fileAttachment;
    setPrompt('');
    setFileAttachment(null);
    
    const userMessageId = `user-${Date.now()}`;
    const modelMessageId = `model-${Date.now()}`;

    setChatHistory(prev => [
      ...prev,
      { id: userMessageId, role: 'user', content: currentPrompt, attachment: currentAttachment || undefined },
      { id: modelMessageId, role: 'model', content: '' } // Placeholder
    ]);
    
    try {
      if (!modelRef.current) throw new Error("Mô hình AI chưa được khởi tạo.");
      
      const parts: Part[] = [{ text: currentPrompt }];
      if (currentAttachment) {
        parts.unshift({
          inlineData: {
            data: currentAttachment.dataUrl.split(',')[1],
            mimeType: currentAttachment.mimeType,
          },
        });
      }

      let resultStream: GenerateContentStreamResult;

      // Use generateContentStream for multimodal input. This doesn't use the chat session history directly.
      // We are managing history manually on the client side.
      if (currentAttachment) {
         resultStream = await modelRef.current.generateContentStream(parts);
      } else {
        // Fallback to chat session if no attachment for conversation history
        if (!chatSessionRef.current) {
          chatSessionRef.current = modelRef.current.startChat();
        }
        resultStream = await chatSessionRef.current.sendMessageStream(currentPrompt);
      }
      
      let responseText = "";
      for await (const chunk of resultStream.stream) {
        const chunkText = chunk.text();
        responseText += chunkText;
        
        setChatHistory(prev => {
          const newHistory = [...prev];
          const lastMessageIndex = newHistory.findIndex(m => m.id === modelMessageId);
          if (lastMessageIndex !== -1) {
            let html = markedRef.current ? String(markedRef.current.parse(responseText)) : responseText;
            html = processKatex(html);
            newHistory[lastMessageIndex].content = html;
          }
          return newHistory;
        });
      }

      // After streaming is complete, scroll to the top of the AI's response
      setTimeout(() => {
        const messageElement = document.getElementById(modelMessageId);
        const viewport = scrollAreaRef.current?.querySelector('[data-radix-scroll-area-viewport]');
        if (messageElement && viewport) {
            const messageTop = messageElement.offsetTop;
            const headerOffset = 80; // Approximate height of header/padding
            viewport.scrollTo({
                top: messageTop - headerOffset,
                behavior: 'smooth'
            });
        }
      }, 100);
      
    } catch (error: any) {
      console.error('Lỗi khi gọi Gemini API:', error);
      const errorMessage: ChatMessage = { id: modelMessageId, role: 'model', content: `<p class="text-red-500">Lỗi: ${error.message}</p>` };
       setChatHistory(prev => {
          const newHistory = [...prev];
          const lastMessageIndex = newHistory.findIndex(m => m.id === modelMessageId);
          if (lastMessageIndex !== -1) {
             newHistory[lastMessageIndex] = errorMessage;
          } else {
             newHistory.push(errorMessage);
          }
          return newHistory;
       });
    } finally {
      setIsLoading(false);
    }
  };
  
  
  const handleOpenExerciseOptions = () => {
    if (isLoading) return;
    
    let initialTopic = prompt.trim();
    if (!initialTopic && chatHistory.length > 0) {
        const lastUserMessage = [...chatHistory].reverse().find(m => m.role === 'user');
        initialTopic = lastUserMessage?.content.replace(/<[^>]*>?/gm, '').substring(0, 100) || "";
    }
    
    setExerciseTopic(initialTopic);
    setIsExerciseOptionsModalOpen(true);
  }
  
  const handleOpenLearningPathOptions = () => {
    if (isLoading) return;
    
    let initialTopic = prompt.trim();
     if (!initialTopic && chatHistory.length > 0) {
        const lastUserMessage = [...chatHistory].reverse().find(m => m.role === 'user');
        initialTopic = lastUserMessage?.content.replace(/<[^>]*>?/gm, '').substring(0, 100) || "";
    }
    
    setPathTopic(initialTopic);
    setIsLearningPathModalOpen(true);
  };

  const createExercise = async () => {
    setIsExerciseOptionsModalOpen(false);
    setCurrentView('exercise');

    let finalTopic = exerciseTopic.trim();
    if (!finalTopic) {
         if (chatHistory.length > 0) {
            finalTopic = "nội dung cuộc trò chuyện";
         } else {
            setStatus({ type: 'error', message: 'Vui lòng nhập chủ đề để tạo bài tập.' });
            setCurrentView('chat');
            return;
         }
    }

    const basePrompt = `Bạn là một AI chuyên tạo ra các bài tập giáo dục.`;
    const topicPrompt = (chatHistory.length > 0 && finalTopic === "nội dung cuộc trò chuyện")
        ? `Dựa trên lịch sử cuộc trò chuyện sau: "${chatHistory.map(m => m.content.replace(/<[^>]*>?/gm, '')).join('; ')}".`
        : `Về chủ đề: "${finalTopic}".`;

    const multipleChoicePromptTail = `
    Tạo ${numQuestions} câu hỏi trắc nghiệm với độ khó ${difficulty}.
    PHẢN HỒI CỦA BẠN BẮT BUỘC CHỈ LÀ MỘT KHỐI MÃ JSON DUY NHẤT. TUYỆT ĐỐI KHÔNG thêm bất kỳ văn bản giới thiệu, kết luận hay giải thích nào bên ngoài khối mã.
    Cấu trúc PHẢI là một mảng JSON hợp lệ của các đối tượng. Mỗi đối tượng phải có các khóa: "question", "options" (một mảng gồm 4 chuỗi), "answer" (chuỗi đáp án đúng đầy đủ), và "explanation".
    Giá trị của "explanation" BẮT BUỘC bằng tiếng Việt và cung cấp lý do chi tiết, sâu sắc tại sao câu trả lời đó đúng.
    VÍ DỤ:\n\`\`\`json
[
  {
    "question": "Vị vua nào đã dời đô từ Hoa Lư về thành Đại La và đổi tên thành Thăng Long?",
    "options": ["Lý Thái Tổ", "Trần Thái Tông", "Lê Lợi", "Ngô Quyền"],
    "answer": "Lý Thái Tổ",
    "explanation": "Năm 1010, vua Lý Thái Tổ, người sáng lập ra nhà Lý, đã nhận thấy thành Đại La (Hà Nội ngày nay) có vị thế 'rồng cuộn hổ ngồi', rất thuận lợi để trở thành trung tâm chính trị, kinh tế của đất nước. Vì vậy, ông đã quyết định dời đô từ Hoa Lư (Ninh Bình) về Đại La và đổi tên thành Thăng Long với ước mong quốc gia sẽ thịnh vượng."
  }
]
\`\`\``;

    const essayPromptTail = `
    Tạo một đề bài tự luận với độ khó ${difficulty}.
    PHẢN HỒI CỦA BẠN BẮT BUỘC CHỈ LÀ MỘT KHỐI MÃ JSON DUY NHẤT. TUYỆT ĐỐI KHÔNG thêm bất kỳ văn bản giới thiệu, kết luận hay giải thích nào bên ngoài khối mã.
    Cấu trúc PHẢI là một đối tượng JSON hợp lệ với khóa "question" và khóa "answer".
    Giá trị của "answer" BẮT BUỘC bằng tiếng Việt và cung cấp một đáp án gợi ý chi tiết, sâu sắc cho học sinh.
    VÍ DỤ:\n\`\`\`json
{
  "question": "Phân tích ý nghĩa của việc dời đô từ Hoa Lư về Thăng Long của vua Lý Thái Tổ.",
  "answer": "Việc dời đô của Lý Thái Tổ không chỉ là một quyết định địa lý mà còn mang ý nghĩa chính trị và văn hóa sâu sắc. Về mặt chính trị, nó khẳng định sự tự chủ của quốc gia, thoát khỏi địa thế phòng thủ ở vùng núi Hoa Lư để hướng ra một trung tâm đồng bằng rộng lớn, thuận lợi cho việc phát triển kinh tế và giao thương. Về văn hóa, tên gọi 'Thăng Long' (Rồng bay lên) thể hiện khát vọng về một quốc gia phát triển hưng thịnh."
}
\`\`\``;

    const exercisePrompt = `${basePrompt} ${topicPrompt} ${exerciseType === 'multiple_choice' ? multipleChoicePromptTail : essayPromptTail}`;

    setIsLoading(true);
    clearExerciseState();
    clearLearningPathState();
    setExercise([]); 
    setStatus({ type: 'info', message: `Đang tạo bài tập về "${finalTopic}"...` });

    try {
        if (!modelRef.current) throw new Error("Mô hình AI chưa được khởi tạo.");
        const result = await modelRef.current.generateContent(exercisePrompt);
        let text = result.response.text();

        let jsonString = text;
        const jsonRegex = /```json\s*([\s\S]*?)\s*```/;
        const match = text.match(jsonRegex);

        if (match && match[1]) {
            jsonString = match[1];
        } else {
            const firstBracket = jsonString.indexOf('[');
            const lastBracket = jsonString.lastIndexOf(']');
            const firstBrace = jsonString.indexOf('{');
            const lastBrace = jsonString.lastIndexOf('}');

            if (exerciseType === 'multiple_choice' && firstBracket !== -1 && lastBracket !== -1 && firstBracket < lastBracket) {
                jsonString = jsonString.substring(firstBracket, lastBracket + 1);
            } else if (exerciseType === 'essay' && firstBrace !== -1 && lastBrace !== -1 && firstBrace < lastBrace) {
                jsonString = jsonString.substring(firstBrace, lastBrace + 1);
            }
        }
        
        try {
            const exerciseData = JSON.parse(jsonString);
            setExercise(exerciseData);
            if(exerciseType === 'multiple_choice') {
                setCurrentQuestionIndex(0);
            }
            setStatus({ type: 'success', message: 'Đã tạo thành công. Hãy bắt đầu!' });
        } catch (jsonError) {
             console.error("Lỗi phân tích JSON:", jsonError, "\nChuỗi gốc:", text, "\nChuỗi đã trích xuất:", jsonString);
             throw new Error("AI không trả về định dạng JSON hợp lệ.");
        }

    } catch (error: any)
    {
        console.error("Lỗi khi xử lý dữ liệu:", error);
        let errorMessage = `Không thể tạo: ${error.message}`;
        if (error.message.includes("JSON")) {
            errorMessage = "AI đã trả về dữ liệu không hợp lệ. Vui lòng thử lại với một chủ đề khác.";
        }
        setStatus({ type: 'error', message: errorMessage });
        setCurrentView('chat'); 
        setExercise(null);
    } finally {
        setIsLoading(false);
    }
  };

  const createLearningPath = async () => {
    setIsLearningPathModalOpen(false);
    setCurrentView('learning_path');
    
    let finalTopic = pathTopic.trim();
    if (!finalTopic) {
        if (chatHistory.length > 0) {
            finalTopic = "nội dung cuộc trò chuyện";
        } else {
            setStatus({ type: 'error', message: 'Vui lòng nhập chủ đề để tạo lộ trình.' });
            setCurrentView('chat');
            return;
        }
    }

    const basePrompt = `Bạn là một gia sư AI chuyên tạo lộ trình học. Phân tích chủ đề và người học, sau đó tạo một lộ trình học bao gồm ${pathLength}.
    You MUST wrap your entire response in a 'json' markdown code block.
    The structure MUST be a valid JSON object with a "topic" key and a "steps" key, which is an array of strings. Each string is a clear, logical title for a learning step.
    Example: \`\`\`json
    {
      "topic": "Định lý Pythagoras",
      "steps": [
        "1. Giới thiệu về tam giác vuông và các cạnh",
        "2. Phát biểu Định lý Pythagoras",
        "3. Chứng minh Định lý Pythagoras bằng hình học",
        "4. Áp dụng: Tính cạnh huyền",
        "5. Áp dụng: Tính cạnh góc vuông",
        "6. Định lý Pythagoras đảo và ứng dụng"
      ]
    }
    \`\`\``;
    
    const topicPrompt = (chatHistory.length > 0 && finalTopic === "nội dung cuộc trò chuyện")
        ? `Dựa trên lịch sử cuộc trò chuyện sau, hãy xác định chủ đề chính và tạo lộ trình học cho một "${learnerLevel}". Conversation History: --- ${chatHistory.map(m => m.content.replace(/<[^>]*>?/gm, '')).join('; ')} ---`
        : `Chủ đề: "${finalTopic}". Trình độ người học: "${learnerLevel}".`;

    const learningPathPrompt = `${topicPrompt} ${basePrompt}`;

    setIsLoading(true);
    clearExerciseState();
    clearLearningPathState();
    setLearningPath({ topic: 'Đang tạo...', steps: [] });
    setStatus({ type: 'info', message: `Đang tạo lộ trình học về "${finalTopic}"...` });
    
    try {
        if (!modelRef.current) throw new Error("Mô hình AI chưa được khởi tạo.");
        const result: GenerateContentResult = await modelRef.current.generateContent(learningPathPrompt);
        const text = result.response.text();
        
        const jsonRegex = /```json\s*([\s\S]*?)\s*```/;
        const match = text.match(jsonRegex);
        if (!match || !match[1]) {
            throw new Error("AI không trả về cấu trúc lộ trình hợp lệ.");
        }
        const pathData: LearningPath = JSON.parse(match[1]);
        
        setLearningPath(pathData);
        setLessonContents({}); // Reset content when a new path is created
        setStatus({ type: 'success', message: `Đã tạo lộ trình cho "${pathData.topic}". Hãy bắt đầu bước đầu tiên!` });

    } catch (error: any) {
        console.error("Lỗi khi tạo lộ trình:", error);
        setStatus({ type: 'error', message: `Không thể tạo lộ trình: ${error.message}` });
        setCurrentView('chat');
        setLearningPath(null); // Reset on error
    } finally {
        setIsLoading(false);
    }
  };

  const fetchLessonContent = async (step: string) => {
    if (lessonContents[step]?.isLoading || lessonContents[step]?.content) {
      return;
    }

    setLessonContents(prev => ({ ...prev, [step]: { isLoading: true, content: '' } }));

    const lessonPrompt = `Bạn là một gia sư AI. Hãy tạo nội dung bài học chi tiết cho chủ đề sau: "${step}".
    Nội dung cần được trình bày rõ ràng, dễ hiểu, bằng tiếng Việt.
    Sử dụng Markdown để định dạng, bao gồm tiêu đề, danh sách, và in đậm.
    Mọi công thức toán học PHẢI dùng cú pháp KaTeX (ví dụ: $E=mc^2$ cho inline hoặc $$E=mc^2$$ cho display).
    Chỉ trả về nội dung bài học, không cần lời chào hay kết luận.`;
    
    try {
        if (!modelRef.current) throw new Error("Mô hình AI chưa được khởi tạo.");
        const resultStream = await modelRef.current.generateContentStream(lessonPrompt);
        
        let responseText = "";
        for await (const chunk of resultStream.stream) {
            const chunkText = chunk.text();
            responseText += chunkText;

            let html = markedRef.current ? String(markedRef.current.parse(responseText)) : responseText;
            html = processKatex(html);
            setLessonContents(prev => ({ ...prev, [step]: { isLoading: true, content: html } }));
        }

        let finalHtml = markedRef.current ? String(markedRef.current.parse(responseText)) : responseText;
        finalHtml = processKatex(finalHtml);
        setLessonContents(prev => ({ ...prev, [step]: { isLoading: false, content: finalHtml } }));

    } catch (error: any) {
        console.error(`Lỗi khi tải bài học cho "${step}":`, error);
        setLessonContents(prev => ({
            ...prev,
            [step]: {
                isLoading: false,
                content: `<p class="text-red-500">Không thể tải nội dung bài học. Lỗi: ${error.message}</p>`
            }
        }));
    }
  };

  const handleAnswer = (option: string) => {
    if (exercise && Array.isArray(exercise) && currentQuestionIndex !== null) {
      const currentQuestion = exercise[currentQuestionIndex];
      const isCorrect = option === currentQuestion.answer;
      setSelectedOption(option);
      setFeedback({ isCorrect, explanation: currentQuestion.explanation });
      if (isCorrect) {
        setScore(prev => prev + 1);
      }
    }
  };

  const handleNextQuestion = () => {
    if (exercise && Array.isArray(exercise) && currentQuestionIndex !== null && currentQuestionIndex < exercise.length - 1) {
      setCurrentQuestionIndex(prev => prev! + 1);
      setFeedback(null);
      setSelectedOption(null);
    } else {
      setCurrentQuestionIndex(exercise && Array.isArray(exercise) ? exercise.length : null);
    }
  };
  
  const renderHtml = (content: string) => {
      if (!markedRef.current) {
        return processKatex(String(content));
      }
      try {
        const html = markedRef.current.parse(String(content));
        return processKatex(String(html));
      } catch (e) {
        return processKatex(String(content));
      }
  };

  const getStatusVariant = (): 'default' | 'destructive' => {
    if (status.type === 'error') return 'destructive';
    return 'default';
  };
  
  const renderExerciseContent = () => {
    if (!exercise) {
        return (
            isLoading && currentView === 'exercise' && (
                <div className="p-6 text-primary animate-pulse">
                    AI đang tạo bài tập, vui lòng đợi...
                </div>
            )
        );
    }

    // Multiple Choice Quiz
    if (Array.isArray(exercise)) {
        if (currentQuestionIndex === null) {
             return (
                isLoading && (
                    <div className="p-6 text-primary animate-pulse">
                        AI đang tạo bài tập, vui lòng đợi...
                    </div>
                )
            );
        }

        if (currentQuestionIndex >= exercise.length) {
            return (
                <div className="text-center space-y-4 p-6">
                    <h3 className="text-2xl font-bold">Hoàn thành!</h3>
                    <p className="text-lg">Điểm của bạn: <span className="font-bold text-primary">{score} / {exercise.length}</span></p>
                    <Button onClick={handleReturnToChat}>Quay lại cuộc trò chuyện</Button>
                </div>
            );
        }

        const question = exercise[currentQuestionIndex];
        return (
            <div className="space-y-4 p-6">
                <p className="font-semibold text-lg" dangerouslySetInnerHTML={{ __html: renderHtml(question.question) }} />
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
                        <div className="mt-2 text-sm prose prose-sm max-w-none" dangerouslySetInnerHTML={{__html: renderHtml(feedback.explanation) }} />
                        <Button className="mt-4 w-full" onClick={handleNextQuestion}>
                           {currentQuestionIndex === exercise.length - 1 ? "Xem kết quả" : "Câu tiếp theo"}
                        </Button>
                    </div>
                )}
            </div>
        );
    }

    // Essay Question
    if ('question' in exercise && 'answer' in exercise) {
        const essay = exercise as EssayQuestion;
        return (
             <div className="space-y-4 p-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Đề bài</CardTitle>
                    </CardHeader>
                    <CardContent className="prose dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: renderHtml(essay.question) }} />
                </Card>
                
                {!isAnswerVisible && (
                    <Button onClick={() => setIsAnswerVisible(true)} className="w-full">
                        Xem đáp án gợi ý
                    </Button>
                )}

                {isAnswerVisible && (
                    <Card className="bg-muted/50">
                        <CardHeader>
                            <CardTitle>Đáp án gợi ý</CardTitle>
                        </CardHeader>
                        <CardContent className="prose dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: renderHtml(essay.answer) }}/>
                    </Card>
                )}
                 <Button onClick={handleReturnToChat} variant="outline" className="w-full">
                    Quay lại cuộc trò chuyện
                </Button>
            </div>
        )
    }

    return null;
  };
  
  const renderChatContent = () => {
    if (chatHistory.length === 0) {
      return (
        <div className="p-6 text-center text-muted-foreground">
          <p>Lịch sử trò chuyện trống.</p>
          <p>Bắt đầu bằng cách gửi một câu hỏi.</p>
        </div>
      );
    }
    return (
      <div className="space-y-4 p-6">
        {chatHistory.map((msg, index) => (
          <div key={msg.id} id={msg.id} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
            {msg.role === 'model' && <Bot className="h-6 w-6 text-primary flex-shrink-0 mt-1" />}
            <div
              className={`prose dark:prose-invert max-w-none prose-p:my-2 prose-headings:my-3 ${
                msg.role === 'user' ? 'max-w-xl bg-primary text-primary-foreground p-3 rounded-lg' : 'w-full'
              }`}
            >
              {msg.attachment?.mimeType.startsWith("image/") && (
                <Image
                  src={msg.attachment.dataUrl}
                  alt="Attachment"
                  width={300}
                  height={300}
                  className="rounded-md mb-2"
                />
              )}
              <div dangerouslySetInnerHTML={{ __html: msg.content }} />
            </div>
            {msg.role === 'user' && <User className="h-6 w-6 text-muted-foreground flex-shrink-0 mt-1" />}
          </div>
        ))}
        {isLoading && currentView === 'chat' && chatHistory.length > 0 && chatHistory[chatHistory.length - 1]?.role === 'model' && chatHistory[chatHistory.length-1]?.content === '' && (
           <div className="flex items-start gap-3">
              <Bot className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
              <div className="w-full">
                <p className="text-primary animate-pulse">AI đang soạn câu trả lời...</p>
              </div>
           </div>
        )}
      </div>
    );
  };

  const renderLearningPathContent = () => {
    if (!learningPath) return null;
     if (learningPath.topic === 'Đang tạo...') {
        return (
            <div className="p-6 text-primary animate-pulse">
                AI đang tạo lộ trình học, vui lòng đợi...
            </div>
        );
    }
    return (
      <div className="p-6">
        <h2 className="text-2xl font-bold font-headline mb-2">Lộ trình học: {learningPath.topic}</h2>
        <p className="text-muted-foreground mb-6">Nhấn vào từng bước để xem nội dung bài học chi tiết do AI tạo ra.</p>
        <Accordion type="single" collapsible className="w-full" onValueChange={(value) => value && fetchLessonContent(value)}>
          {learningPath.steps.map((step, index) => (
            <AccordionItem value={step} key={index}>
              <AccordionTrigger>
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                    {index + 1}
                  </div>
                  <span className="text-left">{step}</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-2">
                 {lessonContents[step]?.isLoading && (
                    <div className="p-4 text-primary animate-pulse">
                        AI đang soạn bài học, vui lòng đợi...
                    </div>
                 )}
                 {lessonContents[step]?.content && <div className="prose dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: lessonContents[step].content }} />}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
         <Button onClick={handleReturnToChat} variant="outline" className="w-full mt-6">
            Quay lại cuộc trò chuyện
        </Button>
      </div>
    );
  }

  const renderInitialView = () => (
    <div className="flex-1 flex flex-col items-center justify-center max-w-3xl w-full mx-auto p-4">
      <div className="text-center mb-8">
          <h1 className="text-4xl font-bold font-headline tracking-tight">
            Trợ lý AI
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Đặt câu hỏi, tạo bài tập, và xây dựng lộ trình học tập cho riêng bạn.
          </p>
      </div>
      <Card className="w-full">
          <CardHeader>
            <CardTitle>Bắt đầu ngay</CardTitle>
            <CardDescription>Nhập câu hỏi và nhấn Gửi, hoặc nhập chủ đề và chọn một chức năng AI bên dưới.</CardDescription>
          </CardHeader>
          <CardContent>
            {renderInputArea()}
          </CardContent>
      </Card>
      {status.message && (
            <Alert variant={getStatusVariant()} className="mt-6">
              <Terminal className="h-4 w-4" />
              <AlertTitle>Trạng thái</AlertTitle>
              <AlertDescription>{status.message}</AlertDescription>
          </Alert>
      )}
    </div>
  );
  
  const renderMainContent = () => {
      switch(currentView) {
          case 'chat':
              return renderChatContent();
          case 'exercise':
              return renderExerciseContent();
          case 'learning_path':
              return renderLearningPathContent();
          default:
              return renderChatContent();
      }
  }

  const renderActiveView = () => (
    <div className="grid md:grid-cols-3 flex-1 gap-6">
        {/* Left Column */}
        <div className="md:col-span-1 flex flex-col gap-6">
            <Card>
                <CardHeader>
                    <CardTitle>Bảng điều khiển</CardTitle>
                    <CardDescription>Nhập yêu cầu của bạn tại đây</CardDescription>
                </CardHeader>
                <CardContent>
                    {renderInputArea()}
                </CardContent>
            </Card>
            <Card className="flex-1">
                 <CardHeader>
                    <CardTitle>Trạng thái hệ thống</CardTitle>
                 </CardHeader>
                 <CardContent>
                    <Alert variant={getStatusVariant()}>
                        <Terminal className="h-4 w-4" />
                        <AlertTitle>{status.type === 'error' ? 'Lỗi' : (status.type === 'success' ? 'Sẵn sàng' : 'Thông tin')}</AlertTitle>
                        <AlertDescription>{status.message}</AlertDescription>
                    </Alert>
                 </CardContent>
            </Card>
        </div>

        {/* Right Column */}
        <div className="md:col-span-2">
            <Card className="h-full">
                <div className="flex items-center justify-between border-b p-4">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        {currentView === 'chat' && <Bot className="h-5 w-5"/>}
                        {currentView === 'exercise' && <BookOpen className="h-5 w-5"/>}
                        {currentView === 'learning_path' && <Route className="h-5 w-5"/>}
                        <span>
                            {currentView === 'chat' && 'Cuộc trò chuyện'}
                            {currentView === 'exercise' && 'Bài tập'}
                            {currentView === 'learning_path' && 'Lộ trình học'}
                        </span>
                    </h2>
                    <Button variant="ghost" onClick={handleNewSession} size="sm">
                        <FilePlus2 className="mr-2 h-4 w-4"/>
                        Phiên mới
                    </Button>
                </div>
                <ScrollArea className="h-[calc(100vh-200px)]" ref={scrollAreaRef}>
                    {renderMainContent()}
                </ScrollArea>
            </Card>
        </div>
    </div>
  );

  const renderInputArea = () => (
      <div className="space-y-4">
        {fileAttachment && (
            <div className="relative p-2 border rounded-md bg-muted/50">
              <div className="flex items-center gap-3">
                {fileAttachment.mimeType.startsWith("image/") ? (
                  <Image
                    src={fileAttachment.dataUrl}
                    alt={fileAttachment.name}
                    width={40}
                    height={40}
                    className="rounded-md object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
                    <FileIcon className="h-6 w-6" />
                  </div>
                )}
                <div className="flex-1 text-sm truncate">
                  <p className="font-medium">{fileAttachment.name}</p>
                  <p className="text-muted-foreground">
                    {(fileAttachment.dataUrl.length * 0.75 / 1024).toFixed(2)} KB
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-1 right-1 h-6 w-6"
                onClick={() => setFileAttachment(null)}
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Xóa tệp</span>
              </Button>
            </div>
        )}
        <div className="relative">
          <Textarea
              id="promptInput"
              rows={3}
              placeholder="Ví dụ: Lịch sử của trường THPT Đỗ Mười? hoặc 'Giải thích công thức $E=mc^2$'"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isLoading}
              className="text-base pr-20"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleStandardSubmit();
                }
              }}
          />
          <div className="absolute right-2 top-2 flex gap-1">
             <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                title="Đính kèm tệp"
              >
                <Paperclip className="h-4 w-4" />
              </Button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/*,application/pdf,.txt,.csv"
              />
              <Button
                size="icon"
                className="h-8 w-8"
                onClick={handleStandardSubmit}
                disabled={isLoading || (!prompt.trim() && !fileAttachment)}
              >
                <Send className="h-4 w-4"/>
              </Button>
           </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
            <Button
                onClick={handleStandardSubmit}
                disabled={isLoading || (!prompt.trim() && !fileAttachment)}
                className="w-full"
            >
                {isLoading && currentView === 'chat' ? 'Đang trả lời...' : 'Gửi câu hỏi'}
            </Button>
        </div>
        <Separator />
         <div className="flex flex-col sm:flex-row gap-2">
            <Button
                onClick={handleOpenExerciseOptions}
                disabled={isLoading}
                className="w-full"
                variant="secondary"
            >
                <BookOpen className="mr-2 h-4 w-4" />
                {isLoading && currentView === 'exercise' ? 'Đang tạo...' : 'Tạo bài tập'}
            </Button>
            <Button
                onClick={handleOpenLearningPathOptions}
                disabled={isLoading}
                className="w-full"
                variant="secondary"
            >
                <Route className="mr-2 h-4 w-4" />
                {isLoading && currentView === 'learning_path' ? 'Đang tạo...' : 'Lộ trình học'}
            </Button>
        </div>
    </div>
  );
  
  const isInitialState = chatHistory.length === 0 && exercise === null && learningPath === null;

  return (
    <div className="flex flex-col h-screen bg-background">
      <Header />
      <main className="flex-1 container mx-auto py-4 px-4 flex flex-col">
        <BackButton />
        {isInitialState ? renderInitialView() : renderActiveView()}
      </main>

       {/* Exercise Options Modal */}
       <Dialog open={isExerciseOptionsModalOpen} onOpenChange={setIsExerciseOptionsModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Tùy chọn bài tập</DialogTitle>
            <DialogDescription>
              Nhập chủ đề và chọn các tùy chọn để AI tạo ra một bài tập cho bạn.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
             <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="exercise-topic" className="text-right">
                    Chủ đề
                </Label>
                <Input
                    id="exercise-topic"
                    value={exerciseTopic}
                    onChange={(e) => setExerciseTopic(e.target.value)}
                    className="col-span-3"
                    placeholder="Ví dụ: Lịch sử Việt Nam"
                />
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
                <Label className="text-right">Loại bài tập</Label>
                <RadioGroup
                    value={exerciseType}
                    onValueChange={(value: ExerciseType) => setExerciseType(value)}
                    className="col-span-3 flex space-x-4"
                >
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="multiple_choice" id="et1" />
                        <Label htmlFor="et1">Trắc nghiệm</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="essay" id="et2" />
                        <Label htmlFor="et2">Tự luận</Label>
                    </div>
                </RadioGroup>
            </div>
            {exerciseType === 'multiple_choice' && (
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="num-questions" className="text-right">
                    Số câu hỏi
                  </Label>
                  <Input
                    id="num-questions"
                    type="number"
                    value={numQuestions}
                    onChange={(e) => setNumQuestions(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="col-span-3"
                    min="1"
                    max="10"
                  />
                </div>
            )}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">Độ khó</Label>
              <RadioGroup
                value={difficulty}
                onValueChange={(value: Difficulty) => setDifficulty(value)}
                className="col-span-3 flex space-x-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Dễ" id="r1" />
                  <Label htmlFor="r1">Dễ</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Trung bình" id="r2" />
                  <Label htmlFor="r2">Trung bình</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Khó" id="r3" />
                  <Label htmlFor="r3">Khó</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={createExercise} disabled={!exerciseTopic.trim()}>Bắt đầu</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Learning Path Options Modal */}
      <Dialog open={isLearningPathModalOpen} onOpenChange={setIsLearningPathModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Tùy chọn Lộ trình học</DialogTitle>
            <DialogDescription>
              Nhập chủ đề và chọn các tùy chọn để AI tạo ra một lộ trình học tập cho bạn.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="path-topic" className="text-right">
                Chủ đề
              </Label>
              <Input
                id="path-topic"
                value={pathTopic}
                onChange={(e) => setPathTopic(e.target.value)}
                className="col-span-3"
                placeholder="Ví dụ: Định lý Pythagoras"
              />
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="path-length" className="text-right">
                Độ chi tiết
              </Label>
               <Select value={pathLength} onValueChange={(value: PathLength) => setPathLength(value)}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Chọn độ chi tiết" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Tóm tắt (3-4 bước)">Tóm tắt (3-4 bước)</SelectItem>
                    <SelectItem value="Tiêu chuẩn (5-6 bước)">Tiêu chuẩn (5-6 bước)</SelectItem>
                    <SelectItem value="Chi tiết (7-9 bước)">Chi tiết (7-9 bước)</SelectItem>
                  </SelectContent>
                </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="learner-level" className="text-right">
                Trình độ
              </Label>
               <Select value={learnerLevel} onValueChange={(value: LearnerLevel) => setLearnerLevel(value)}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Chọn trình độ của bạn" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Người mới bắt đầu">Người mới bắt đầu</SelectItem>
                    <SelectItem value="Người có kiến thức cơ bản">Người có kiến thức cơ bản</SelectItem>
                    <SelectItem value="Người muốn tìm hiểu nâng cao">Người muốn tìm hiểu nâng cao</SelectItem>
                  </SelectContent>
                </Select>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={createLearningPath} disabled={!pathTopic.trim()}>Tạo lộ trình</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
