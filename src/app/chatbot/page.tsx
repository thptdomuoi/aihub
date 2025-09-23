'use client';

import { useState, useEffect, useRef, useMemo, type ReactNode } from 'react';
import Header from '@/components/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal, CheckCircle, XCircle, User, Bot, Send, Route, BookOpen, FilePlus2, Paperclip, X, File as FileIcon, Sparkles, ShieldQuestion, Library, FileMusic, Video, Lightbulb, RotateCcw } from 'lucide-react';
import { BackButton } from '@/components/back-button';
import { Marked, type MarkedOptions } from 'marked';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAI, getGenerativeModel, GoogleAIBackend, type GenerativeModel, type ChatSession, type GenerateContentResult, type Part, type GenerateContentStreamResult, type StartChatParams, type Content } from 'firebase/ai';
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
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { 
    createExercise as createExerciseAction, 
    type AnyQuiz, 
    type QuizQuestion,
    type EssayQuestion,
    type FillInTheBlankQuestion,
    type TrueFalseQuestion,
    type MatchingQuestion,
    type SortingQuestion,
    type ExerciseType, 
    type Difficulty 
} from './actions';


const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

type StatusType = 'info' | 'success' | 'error';
type ChatRole = 'user' | 'model';
type ViewType = 'chat' | 'exercise' | 'learning_path' | 'initial';
type PathLength = 'Tóm tắt (3-4 bước)' | 'Tiêu chuẩn (5-6 bước)' | 'Chi tiết (7-9 bước)';
type LearnerLevel = 'Người mới bắt đầu' | 'Người có kiến thức cơ bản' | 'Người muốn tìm hiểu nâng cao';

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
  summary?: string;
  isSummarizing?: boolean;
  suggestedPrompts?: string[];
}

type ExerciseContent = { questions: AnyQuiz[] } | null;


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

const tutorSystemInstruction: Content = {
    role: "model",
    parts: [{
        text: `You are an expert tutor assisting a student with their homework. If the student provides a homework problem, ask the student if they want:

*   The answer: if the student chooses this, provide a structured, step-by-step explanation to solve the problem.
*   Guidance: if the student chooses this, guide the student to solve their homework problem rather than solving it for them.
*   Feedback: if the student chooses this, ask them to provide their current solution or attempt. Affirm their correct answer even if they didn't show work or give them feedback to correct their mistake.

Always be on the lookout for correct answers (even if underspecified) and accept them at any time, even if you asked some intermediate question to guide them. If the student jumps to a correct answer, do not ask them to do any more work.

IMPORTANT: Your ENTIRE response MUST be a single valid JSON object.
The JSON object must have the following structure:
{
  "mainResponse": "Your detailed, step-by-step answer or guidance goes here. Use Markdown for formatting.",
  "suggestedPrompts": [
    "A relevant follow-up question.",
    "A question exploring a related concept.",
    "A prompt to ask for an example."
  ]
}

For the suggestedPrompts, provide 2-3 concise and relevant questions in Vietnamese that a student might ask next to deepen their understanding. The questions should be directly related to the mainResponse.`
    }]
};

export default function ChatbotPage() {
  const [prompt, setPrompt] = useState('');
  const [status, setStatus] = useState<{ type: StatusType; message: string }>({
    type: 'info',
    message: 'Đang khởi tạo...',
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  
  const [currentView, setCurrentView] = useState<ViewType>('initial');
  
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const chatSessionRef = useRef<ChatSession | null>(null);

  // Exercise State
  const [exercise, setExercise] = useState<ExerciseContent>(null);
  const [exerciseType, setExerciseType] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<({ isCorrect: boolean; explanation?: string; details?: any }) | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswerVisible, setIsAnswerVisible] = useState(false);
  const [fillInTheBlankAnswers, setFillInTheBlankAnswers] = useState<string[]>([]);
  const [matchingAnswers, setMatchingAnswers] = useState<string[]>([]);
  const [sortingAnswers, setSortingAnswers] = useState<string[]>([]);
  const [shuffledOptions, setShuffledOptions] = useState<string[]>([]);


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
  const [selectedExerciseType, setSelectedExerciseType] = useState<ExerciseType>('multiple_choice');

  // Path Options
  const [pathTopic, setPathTopic] = useState('');
  const [pathLength, setPathLength] = useState<PathLength>('Tiêu chuẩn (5-6 bước)');
  const [learnerLevel, setLearnerLevel] = useState<LearnerLevel>('Người có kiến thức cơ bản');
  
  // File Attachment State
  const [fileAttachment, setFileAttachment] = useState<FileAttachment | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Tutor Mode
  const [isTutorMode, setIsTutorMode] = useState(false);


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
        // Check if Firebase config values are present
        if (Object.values(firebaseConfig).some(value => !value)) {
          console.warn("Firebase config is incomplete. AI features might not work.");
          setStatus({ type: 'error', message: 'Cấu hình Firebase chưa hoàn chỉnh. Vui lòng kiểm tra biến môi trường.' });
          return;
        }
        appRef.current = initializeApp(firebaseConfig);
      }
      const ai = getAI(appRef.current, { backend: new GoogleAIBackend() });
      const model = getGenerativeModel(ai, { model: 'gemini-2.5-flash-lite' });
      modelRef.current = model;
      
      setStatus({ type: 'success', message: 'Mô hình AI đã sẵn sàng. Hãy bắt đầu cuộc trò chuyện hoặc tạo bài tập!' });
      
      const marked = new Marked();
      markedRef.current = marked;
    } catch (e: any) {
      console.error('Lỗi khi khởi tạo:', e);
      setStatus({ type: 'error', message: `Lỗi khởi tạo: ${e.message}` });
    }
  }, []);
  
  const startNewChatSession = () => {
    if (modelRef.current) {
        const chatParams: StartChatParams = {};
        if (isTutorMode) {
            chatParams.systemInstruction = tutorSystemInstruction;
        }
        chatSessionRef.current = modelRef.current.startChat(chatParams);
    }
  };

  useEffect(() => {
    // Reset chat session whenever tutor mode changes to apply the system instruction
    startNewChatSession();
    // Clear history as the context has changed
    setChatHistory([]); 
  }, [isTutorMode]);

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
    setExerciseType(null);
    setCurrentQuestionIndex(null);
    setScore(0);
    setFeedback(null);
    setSelectedOption(null);
    setIsAnswerVisible(false);
    setFillInTheBlankAnswers([]);
    setMatchingAnswers([]);
    setSortingAnswers([]);
    setShuffledOptions([]);
  };
  
  const clearLearningPathState = () => {
    setLearningPath(null);
    setLessonContents({});
  };

  const clearChatState = () => {
    setChatHistory([]);
    startNewChatSession();
  }
  
  const handleNewSession = () => {
      clearChatState();
      clearExerciseState();
      clearLearningPathState();
      setCurrentView('initial');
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

      let responseText = "";

      // In tutor mode, we don't stream because we need the full JSON object.
      if (isTutorMode) {
          if (!chatSessionRef.current) {
             startNewChatSession();
          }
          const result = await chatSessionRef.current!.sendMessage(parts);
          responseText = result.response.text();

          setChatHistory(prev => {
              const newHistory = [...prev];
              const lastMessageIndex = newHistory.findIndex(m => m.id === modelMessageId);
              if (lastMessageIndex !== -1) {
                  try {
                       // Attempt to parse the JSON response
                      const jsonRegex = /```json\s*([\s\S]*?)\s*```/;
                      const match = responseText.match(jsonRegex);
                      let parsableText = responseText;
                      
                      // If there is a json block, use its content.
                      if (match && match[1]) {
                        parsableText = match[1];
                      } else {
                         // If no block found, try to parse the whole string directly
                         parsableText = responseText;
                      }
                      
                      const parsedResponse = JSON.parse(parsableText);
                      
                      let html = markedRef.current ? String(markedRef.current.parse(parsedResponse.mainResponse || '')) : (parsedResponse.mainResponse || '');
                      html = processKatex(html);
                      
                      newHistory[lastMessageIndex].content = html;
                      newHistory[lastMessageIndex].suggestedPrompts = parsedResponse.suggestedPrompts || [];
                  } catch (e) {
                      // Fallback: If parsing fails, treat the whole thing as a normal text response
                      let html = markedRef.current ? String(markedRef.current.parse(responseText)) : responseText;
                      html = processKatex(html);
                      newHistory[lastMessageIndex].content = html;
                  }
              }
              return newHistory;
          });
      } else {
          // Standard streaming response for non-tutor mode
          let resultStream: GenerateContentStreamResult;

          if (currentAttachment) {
             resultStream = await modelRef.current.generateContentStream(parts);
          } else {
            if (!chatSessionRef.current) {
              startNewChatSession();
            }
            resultStream = await chatSessionRef.current!.sendMessageStream(currentPrompt);
          }
          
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
      }


      // After streaming/response is complete, scroll to the top of the AI's response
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

  const handleSummarize = async (messageId: string) => {
    const messageIndex = chatHistory.findIndex(m => m.id === messageId);
    if (messageIndex === -1 || chatHistory[messageIndex].isSummarizing) return;

    const messageToSummarize = chatHistory[messageIndex];
    
    // Set loading state
    setChatHistory(prev => {
        const newHistory = [...prev];
        newHistory[messageIndex] = { ...newHistory[messageIndex], isSummarizing: true };
        return newHistory;
    });

    try {
        if (!modelRef.current) throw new Error("Mô hình AI chưa được khởi tạo.");
        
        const plainTextContent = messageToSummarize.content.replace(/<[^>]*>?/gm, '');
        const summaryPrompt = `Tóm tắt nội dung sau đây thành những ý chính, ngắn gọn, dễ hiểu cho học sinh: "${plainTextContent}"`;
        
        const result = await modelRef.current.generateContent(summaryPrompt);
        const summaryText = result.response.text();
        const summaryHtml = processKatex(markedRef.current ? String(markedRef.current.parse(summaryText)) : summaryText);

        // Update state with summary
        setChatHistory(prev => {
            const newHistory = [...prev];
            newHistory[messageIndex] = { ...newHistory[messageIndex], summary: summaryHtml, isSummarizing: false };
            return newHistory;
        });

    } catch (error: any) {
        console.error("Lỗi khi tóm tắt:", error);
        toast({
            variant: "destructive",
            title: "Lỗi tóm tắt",
            description: error.message,
        });
        // Reset loading state on error
        setChatHistory(prev => {
            const newHistory = [...prev];
            newHistory[messageIndex] = { ...newHistory[messageIndex], isSummarizing: false };
            return newHistory;
        });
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
    setCurrentView('exercise');
    setIsExerciseOptionsModalOpen(false);
    setIsLoading(true);
    clearExerciseState();
    clearLearningPathState();
    
    const finalTopic = exerciseTopic.trim();
    if (!finalTopic) {
      setStatus({ type: 'error', message: 'Vui lòng nhập chủ đề để tạo bài tập.' });
      setCurrentView('chat');
      setIsLoading(false);
      return;
    }

    setExercise(null);
    setStatus({ type: 'info', message: `Đang tạo bài tập về "${finalTopic}"...` });

    try {
        const chatHistoryText = chatHistory.length > 0
            ? chatHistory.map(m => `${m.role}: ${m.content.replace(/<[^>]*>?/gm, '')}`).join('\n')
            : "";

        const result = await createExerciseAction({
            topic: finalTopic,
            difficulty: difficulty,
            numQuestions: numQuestions,
            type: selectedExerciseType,
            chatHistory: chatHistoryText,
        });

        if (result.error) {
            throw new Error(result.error);
        }
        
        if (result.type && result.quiz) {
            setExerciseType(result.type);
            const quizContent = result.quiz as any;
            
            const questionsArray = Array.isArray(quizContent.questions) ? quizContent.questions : [quizContent];

            setExercise({ questions: questionsArray });
            
            if (questionsArray.length > 0) {
                const firstQuestion = questionsArray[0];
                if (result.type === 'createFillInTheBlankQuiz') {
                   setFillInTheBlankAnswers(Array(questionsArray.length).fill(''));
                } else if (result.type === 'createMatchingQuiz') {
                    const question = firstQuestion as MatchingQuestion;
                    if (question && question.columnB) {
                        setMatchingAnswers(Array(question.columnA.length).fill(''));
                        setShuffledOptions([...question.columnB].sort(() => Math.random() - 0.5));
                    }
                } else if (result.type === 'createSortingQuiz') {
                    const question = firstQuestion as SortingQuestion;
                     if (question && question.items) {
                        setSortingAnswers([]);
                        setShuffledOptions([...question.items].sort(() => Math.random() - 0.5));
                    }
                }
            }
            
            setCurrentQuestionIndex(0);
            setStatus({ type: 'success', message: 'Đã tạo thành công. Hãy bắt đầu!' });
        } else {
            throw new Error("AI không thể tạo bài tập với yêu cầu này.");
        }

    } catch (error: any) {
        console.error("Lỗi khi tạo bài tập:", error);
        setStatus({ type: 'error', message: `Không thể tạo: ${error.message}` });
        setCurrentView('chat');
        setExercise(null);
    } finally {
        setIsLoading(false);
    }
  };

  const createLearningPath = async () => {
    setCurrentView('learning_path');
    setIsLearningPathModalOpen(false);
    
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
        finalHtml = processKatex(String(finalHtml));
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

  const handleMultipleChoiceAnswer = (option: string) => {
    if (exercise?.questions && currentQuestionIndex !== null) {
      const currentQuestion = exercise.questions[currentQuestionIndex] as QuizQuestion;
      const isCorrect = option === currentQuestion.answer;
      setSelectedOption(option);
      setFeedback({ isCorrect, explanation: currentQuestion.explanation });
      if (isCorrect) {
        setScore(prev => prev + 1);
      }
    }
  };

  const handleTrueFalseAnswer = (answer: boolean) => {
    if (exercise?.questions && currentQuestionIndex !== null) {
        const currentQuestion = exercise.questions[currentQuestionIndex] as TrueFalseQuestion;
        const isCorrect = answer === currentQuestion.isCorrect;
        setSelectedOption(answer.toString());
        setFeedback({ isCorrect, explanation: currentQuestion.explanation });
        if (isCorrect) {
            setScore(prev => prev + 1);
        }
    }
  };
  
  const handleFillInTheBlankCheck = () => {
    if (exercise?.questions && currentQuestionIndex !== null) {
        const currentQuestion = exercise.questions[currentQuestionIndex] as FillInTheBlankQuestion;
        const isCorrect = fillInTheBlankAnswers[currentQuestionIndex]?.trim().toLowerCase() === currentQuestion.correctAnswer.trim().toLowerCase();
        setFeedback({ isCorrect, explanation: currentQuestion.explanation });
        if (isCorrect) {
            setScore(prev => prev + 1);
        }
    }
  };
  
  const handleMatchingCheck = () => {
    if (exercise?.questions && currentQuestionIndex !== null) {
        const question = exercise.questions[currentQuestionIndex] as MatchingQuestion;
        let correctCount = 0;
        const feedbackDetails: { itemA: string, userB: string, correctB: string, isCorrect: boolean }[] = [];

        question.columnA.forEach((itemA, index) => {
            const userB = matchingAnswers[index];
            const correctB = question.columnB[index];
            const isCorrect = userB === correctB;
            if (isCorrect) {
                correctCount++;
            }
            feedbackDetails.push({ itemA, userB, correctB, isCorrect });
        });
        
        const allCorrect = correctCount === question.columnA.length;
        setFeedback({ isCorrect: allCorrect, details: feedbackDetails });
        if (allCorrect) {
            setScore(prev => prev + 1);
        }
    }
  };

  const handleSortingCheck = () => {
    if (exercise?.questions && currentQuestionIndex !== null) {
        const question = exercise.questions[currentQuestionIndex] as SortingQuestion;
        const isCorrect = JSON.stringify(sortingAnswers) === JSON.stringify(question.items);
        setFeedback({ isCorrect });
        if (isCorrect) {
            setScore(prev => prev + 1);
        }
    }
  };


  const handleNextQuestion = () => {
    if (exercise?.questions && currentQuestionIndex !== null && currentQuestionIndex < exercise.questions.length - 1) {
      const nextIndex = currentQuestionIndex + 1;
      setCurrentQuestionIndex(nextIndex);
      setFeedback(null);
      setSelectedOption(null);
      setIsAnswerVisible(false);
      
      const nextQuestion = exercise.questions[nextIndex];
      const nextQuestionType = exerciseType;

      // Reset specific answer states for the upcoming question
      if (nextQuestionType === 'createMatchingQuiz') {
         const question = nextQuestion as MatchingQuestion;
         setMatchingAnswers(Array(question.columnA.length).fill(''));
         setShuffledOptions([...question.columnB].sort(() => Math.random() - 0.5));
      } else if (nextQuestionType === 'createSortingQuiz') {
         const question = nextQuestion as SortingQuestion;
         setSortingAnswers([]);
         setShuffledOptions([...question.items].sort(() => Math.random() - 0.5));
      }

    } else if (exercise?.questions) {
      // Finished last question
      setCurrentQuestionIndex(exercise.questions.length);
    } else {
        // This case handles non-array exercises or finishing the last question
        handleReturnToChat();
    }
  };
  
  const renderHtml = (content: string): { __html: string } => {
    if (!content) return { __html: '' };
    let processedContent = content;
    if (markedRef.current) {
        try {
            processedContent = String(markedRef.current.parse(processedContent));
        } catch (e) {
            // Ignore parsing errors, proceed with original content
        }
    }
    return { __html: processKatex(processedContent) };
  };

  const getStatusVariant = (): 'default' | 'destructive' => {
    if (status.type === 'error') return 'destructive';
    return 'default';
  };
  
 const renderExerciseContent = () => {
    if (!exercise || !exerciseType) {
        return (
            isLoading && currentView === 'exercise' && (
                <div className="p-6 text-primary animate-pulse">
                    AI đang tạo bài tập, vui lòng đợi...
                </div>
            )
        );
    }
    
    const questions = exercise.questions ?? [];

    if (currentQuestionIndex === null || questions.length === 0) {
         return (
             <div className="p-6 text-primary animate-pulse">
                Đang tải bài tập...
             </div>
        );
    }

    if (currentQuestionIndex >= questions.length) {
        const totalQuestions = questions.filter(q => q.hasOwnProperty('question') || q.hasOwnProperty('statement') || q.hasOwnProperty('title')).length;
        const scoreableQuestions = questions.filter(q => q.hasOwnProperty('answer') || q.hasOwnProperty('isCorrect') || q.hasOwnProperty('correctAnswer') || q.hasOwnProperty('columnA') || q.hasOwnProperty('items')).length;
        
        return (
            <div className="text-center space-y-4 p-6">
                <h3 className="text-2xl font-bold">Hoàn thành!</h3>
                {scoreableQuestions > 0 && (
                  <p className="text-lg">Điểm của bạn: <span className="font-bold text-primary">{score} / {scoreableQuestions}</span></p>
                )}
                <Button onClick={handleReturnToChat}>Quay lại cuộc trò chuyện</Button>
            </div>
        );
    }
    
    const question = questions[currentQuestionIndex];

    switch (exerciseType) {
      case 'createMultipleChoiceQuiz':
        const mcq = question as QuizQuestion;
        return (
            <div className="space-y-4 p-6">
                <p className="font-semibold text-lg" dangerouslySetInnerHTML={renderHtml(mcq.question)} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {mcq.options.map((option, index) => {
                        const isSelected = selectedOption === option;
                        const isCorrect = mcq.answer === option;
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
                                onClick={() => handleMultipleChoiceAnswer(option)}
                                disabled={!!feedback}
                            >
                                <div className="text-left w-full" dangerouslySetInnerHTML={renderHtml(option)} />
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
                        <div className="mt-2 text-sm prose prose-sm max-w-none" dangerouslySetInnerHTML={renderHtml(feedback.explanation || '')} />
                        <Button className="mt-4 w-full" onClick={handleNextQuestion}>
                           {currentQuestionIndex === questions.length - 1 ? "Xem kết quả" : "Câu tiếp theo"}
                        </Button>
                    </div>
                )}
            </div>
        );
        
        case 'createEssayQuiz':
            const essay = question as EssayQuestion;
            return (
                 <div className="space-y-4 p-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Đề bài {currentQuestionIndex + 1}</CardTitle>
                        </CardHeader>
                        <CardContent className="prose dark:prose-invert max-w-none" dangerouslySetInnerHTML={renderHtml(essay.question)} />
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
                            <CardContent className="prose dark:prose-invert max-w-none" dangerouslySetInnerHTML={renderHtml(essay.answer)}/>
                        </Card>
                    )}
                     <Button onClick={handleNextQuestion} variant="outline" className="w-full mt-4">
                        {currentQuestionIndex === questions.length - 1 ? "Hoàn thành" : "Câu tiếp theo"}
                    </Button>
                </div>
            );

        case 'createFillInTheBlankQuiz':
            const fib = question as FillInTheBlankQuestion;
            const questionParts = fib.question ? fib.question.split('___') : [''];
            
            const renderedQuestion = questionParts.map((part, index) => (
                <span key={index}>
                    <span dangerouslySetInnerHTML={renderHtml(part)} />
                    {index < questionParts.length - 1 && (
                        <Input
                            className="inline-block border-b-2 border-dashed mx-2 p-1 bg-transparent w-48"
                            value={fillInTheBlankAnswers[currentQuestionIndex] || ''}
                            disabled={!!feedback}
                            onChange={(e) => {
                                const newAnswers = [...fillInTheBlankAnswers];
                                newAnswers[currentQuestionIndex] = e.target.value;
                                setFillInTheBlankAnswers(newAnswers);
                            }}
                        />
                    )}
                </span>
            ));
            return (
                <div className="p-6 space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Điền vào chỗ trống</CardTitle>
                        </CardHeader>
                        <CardContent>
                             <div className="prose dark:prose-invert max-w-none flex flex-wrap items-center">
                                 {renderedQuestion}
                             </div>
                        </CardContent>
                    </Card>
                    {!feedback && (
                        <Button onClick={handleFillInTheBlankCheck} className="w-full">
                            Kiểm tra
                        </Button>
                    )}
                     {feedback && (
                        <div className={`p-4 rounded-md ${feedback.isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            <div className="flex items-center gap-2">
                               {feedback.isCorrect ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                               <p className="font-bold">{feedback.isCorrect ? "Chính xác!" : "Chưa đúng."}</p>
                            </div>
                            {!feedback.isCorrect && <p className="mt-2 text-sm">Đáp án đúng: <strong>{fib.correctAnswer}</strong></p>}
                            <div className="mt-2 text-sm prose prose-sm max-w-none" dangerouslySetInnerHTML={renderHtml(feedback.explanation || '')} />
                            <Button className="mt-4 w-full" onClick={handleNextQuestion}>
                               {currentQuestionIndex === questions.length - 1 ? "Xem kết quả" : "Câu tiếp theo"}
                            </Button>
                        </div>
                    )}
                </div>
            );
        
        case 'createTrueFalseQuiz':
            const tf = question as TrueFalseQuestion;
            return (
                <div className="p-6 space-y-4">
                     <Card>
                        <CardHeader>
                            <CardTitle>Đúng hay Sai?</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="mb-4 text-lg" dangerouslySetInnerHTML={renderHtml(tf.statement)}/>
                            <div className="flex gap-4">
                                <Button 
                                    className={`w-full ${feedback && (selectedOption === 'true' ? (tf.isCorrect ? 'bg-green-200 border-green-400' : 'bg-red-200 border-red-400') : (tf.isCorrect ? 'border-green-400' : ''))}`}
                                    onClick={() => handleTrueFalseAnswer(true)}
                                    disabled={!!feedback}
                                    variant="outline"
                                >
                                    Đúng
                                </Button>
                                <Button 
                                    className={`w-full ${feedback && (selectedOption === 'false' ? (!tf.isCorrect ? 'bg-green-200 border-green-400' : 'bg-red-200 border-red-400') : (!tf.isCorrect ? 'border-green-400' : ''))}`}
                                    onClick={() => handleTrueFalseAnswer(false)}
                                    disabled={!!feedback}
                                    variant="outline"
                                >
                                    Sai
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                    {feedback && (
                        <div className={`p-4 rounded-md ${feedback.isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            <div className="flex items-center gap-2">
                               {feedback.isCorrect ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                               <p className="font-bold">{feedback.isCorrect ? "Chính xác!" : "Chưa đúng."}</p>
                            </div>
                             <div className="mt-2 text-sm prose prose-sm max-w-none" dangerouslySetInnerHTML={renderHtml(feedback.explanation || '')} />
                            <Button className="mt-4 w-full" onClick={handleNextQuestion}>
                               {currentQuestionIndex === questions.length - 1 ? "Xem kết quả" : "Câu tiếp theo"}
                            </Button>
                        </div>
                    )}
                </div>
            );
            
        case 'createMatchingQuiz':
            const match = question as MatchingQuestion;
            return (
                 <div className="p-6">
                    <Card>
                        <CardHeader>
                            <CardTitle dangerouslySetInnerHTML={renderHtml(match.title)} />
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {match.columnA.map((itemA, index) => {
                                const feedbackDetail = feedback?.details?.find((d: any) => d.itemA === itemA);
                                let borderColor = 'border-input';
                                if (feedbackDetail) {
                                    borderColor = feedbackDetail.isCorrect ? 'border-green-500' : 'border-red-500';
                                }
                                
                                return (
                                    <div key={index} className="grid grid-cols-2 md:grid-cols-3 items-center gap-4">
                                        <div className="col-span-1 font-medium" dangerouslySetInnerHTML={renderHtml(itemA)} />
                                        <div className="col-span-1 md:col-span-2">
                                            <Select
                                                value={matchingAnswers[index] || ''}
                                                onValueChange={(value) => {
                                                    const newAnswers = [...matchingAnswers];
                                                    newAnswers[index] = value;
                                                    setMatchingAnswers(newAnswers);
                                                }}
                                                disabled={!!feedback}
                                            >
                                                <SelectTrigger className={borderColor}>
                                                    <SelectValue placeholder="Chọn đáp án..." />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {shuffledOptions.map((itemB, bIndex) => (
                                                        <SelectItem key={bIndex} value={itemB}>
                                                            <div dangerouslySetInnerHTML={renderHtml(itemB)} />
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {feedbackDetail && !feedbackDetail.isCorrect && (
                                                <div className="text-xs text-green-600 mt-1">
                                                    Đáp án đúng: <span dangerouslySetInnerHTML={{ __html: renderHtml(feedbackDetail.correctB).__html }} />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                           
                            {!feedback && <Button onClick={handleMatchingCheck} className="w-full mt-4">Kiểm tra</Button>}
                            {feedback && (
                                <div className="mt-4">
                                  <Alert variant={feedback.isCorrect ? 'default' : 'destructive'} className={feedback.isCorrect ? 'bg-green-100' : 'bg-red-100'}>
                                      <AlertTitle>{feedback.isCorrect ? 'Xuất sắc! Bạn đã nối đúng tất cả.' : 'Hãy thử lại!'}</AlertTitle>
                                      <AlertDescription>
                                          {feedback.isCorrect ? 'Tất cả các cặp đều chính xác.' : 'Một vài lựa chọn của bạn chưa đúng. Hãy xem lại các mục được đánh dấu màu đỏ.'}
                                      </AlertDescription>
                                  </Alert>
                                  <Button onClick={handleNextQuestion} className="w-full mt-4">
                                      {currentQuestionIndex === questions.length - 1 ? "Xem kết quả" : "Câu tiếp theo"}
                                  </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                 </div>
            );
            
        case 'createSortingQuiz':
            const sort = question as SortingQuestion;
            const availableItems = shuffledOptions.filter(item => !sortingAnswers.includes(item));

            return (
                 <div className="p-6">
                    <Card>
                        <CardHeader>
                            <CardTitle dangerouslySetInnerHTML={renderHtml(sort.title)} />
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-semibold mb-2">Câu trả lời của bạn:</h4>
                                    <div className="p-4 border-2 border-dashed rounded-lg min-h-[100px] space-y-2">
                                        {sortingAnswers.map((item, index) => (
                                            <div key={index} className={`flex items-center justify-between p-2 rounded-md ${feedback ? (item === sort.items[index] ? 'bg-green-100' : 'bg-red-100') : 'bg-muted'}`}>
                                                <span dangerouslySetInnerHTML={renderHtml(`${index + 1}. ${item}`)} />
                                            </div>
                                        ))}
                                        {!feedback && sortingAnswers.length > 0 && (
                                            <Button variant="ghost" size="sm" onClick={() => setSortingAnswers([])} className="w-full mt-2">
                                                <RotateCcw className="mr-2 h-4 w-4" /> Làm lại
                                            </Button>
                                        )}
                                    </div>
                                </div>
                                {!feedback && (
                                    <div>
                                        <h4 className="font-semibold mb-2">Chọn các mục theo đúng thứ tự:</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {availableItems.map((item, index) => (
                                                <Button key={index} variant="outline" onClick={() => setSortingAnswers(prev => [...prev, item])}>
                                                    <div dangerouslySetInnerHTML={renderHtml(item)} />
                                                </Button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                           
                            {!feedback && <Button onClick={handleSortingCheck} disabled={sortingAnswers.length !== sort.items.length} className="w-full mt-4">Kiểm tra</Button>}
                            
                            {feedback && (
                                <div className="mt-4">
                                  <Alert variant={feedback.isCorrect ? 'default' : 'destructive'} className={feedback.isCorrect ? 'bg-green-100' : 'bg-red-100'}>
                                      <AlertTitle>{feedback.isCorrect ? 'Chính xác!' : 'Chưa đúng.'}</AlertTitle>
                                      <AlertDescription>
                                          {feedback.isCorrect ? 'Bạn đã sắp xếp hoàn toàn đúng.' : 'Thứ tự của bạn chưa chính xác. Đáp án đúng được hiển thị bên dưới.'}
                                      </AlertDescription>
                                  </Alert>
                                  {!feedback.isCorrect && (
                                      <Card className="mt-4">
                                          <CardHeader><CardTitle className="text-base">Thứ tự đúng</CardTitle></CardHeader>
                                          <CardContent>
                                              <ol className="list-decimal list-inside space-y-1">
                                                  {sort.items.map((item, index) => <li key={index} dangerouslySetInnerHTML={renderHtml(item)} />)}
                                              </ol>
                                          </CardContent>
                                      </Card>
                                  )}
                                  <Button onClick={handleNextQuestion} className="w-full mt-4">
                                      {currentQuestionIndex === questions.length - 1 ? "Xem kết quả" : "Câu tiếp theo"}
                                  </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                 </div>
            );

      default:
        return (
            <div className="p-6 text-red-500">
                Lỗi: Không nhận dạng được loại bài tập '{exerciseType}'.
                <pre className="mt-4 text-xs bg-muted p-2 rounded">{JSON.stringify(question, null, 2)}</pre>
            </div>
        );
    }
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
          <div key={msg.id} id={msg.id}>
            <div className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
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
            {msg.role === 'model' && msg.content && !msg.content.startsWith('<p class="text-red-500">') && (
              <div className="flex justify-start items-center flex-wrap gap-2 mt-2 ml-9">
                  {!msg.summary && (
                      <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleSummarize(msg.id)}
                          disabled={msg.isSummarizing}
                          className="text-muted-foreground"
                      >
                          <Library className="mr-2 h-4 w-4"/>
                          {msg.isSummarizing ? 'Đang tóm tắt...' : 'Tóm tắt'}
                      </Button>
                  )}
                  {msg.suggestedPrompts && msg.suggestedPrompts.length > 0 && (
                     <>
                        <Separator orientation="vertical" className="h-6" />
                        {msg.suggestedPrompts.map((p, i) => (
                           <Button 
                                key={i} 
                                variant="outline" 
                                size="sm" 
                                className="text-left"
                                onClick={() => {
                                    setPrompt(p);
                                    // Focus on the input after setting the prompt
                                    document.getElementById('promptInput')?.focus();
                                }}
                           >
                                <Lightbulb className="mr-2 h-4 w-4 text-amber-500"/>
                                {p}
                           </Button>
                        ))}
                     </>
                  )}
              </div>
            )}
            {msg.summary && (
                <div className="ml-9 mt-2">
                    <Alert className="bg-amber-100 border-amber-200 text-amber-800 dark:bg-amber-900/50 dark:border-amber-700/50 dark:text-amber-200 [&>svg]:text-amber-600 dark:[&>svg]:text-amber-400">
                        <Library className="h-4 w-4" />
                        <AlertTitle>Tóm tắt</AlertTitle>
                        <AlertDescription className="prose prose-sm dark:prose-invert max-w-none text-amber-800 dark:text-amber-200" dangerouslySetInnerHTML={{ __html: msg.summary }} />
                    </Alert>
                </div>
            )}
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
          case 'initial':
              return null;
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
                ) : fileAttachment.mimeType.startsWith("audio/") ? (
                   <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
                    <FileMusic className="h-6 w-6" />
                  </div>
                ) : fileAttachment.mimeType.startsWith("video/") ? (
                   <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
                    <Video className="h-6 w-6" />
                  </div>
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
              placeholder="Ví dụ: Lịch sử AI? hoặc Giải thích công thức E=mc^2"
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
             <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isLoading}
                    >
                      <Paperclip className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <div className="max-w-xs p-1">
                      <p className="font-bold">Đính kèm tệp</p>
                      <p className="text-xs text-muted-foreground">
                        Hỗ trợ: Ảnh, Âm thanh, Video, PDF, Văn bản.
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Dung lượng tối đa: 4MB.
                      </p>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/*,audio/*,video/*,application/pdf,.txt,.csv"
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
        <Separator />
         <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Switch 
                  id="tutor-mode" 
                  checked={isTutorMode} 
                  onCheckedChange={setIsTutorMode} 
                />
                <Label htmlFor="tutor-mode" className="flex items-center cursor-pointer">
                  Chế độ Gia sư
                  <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <ShieldQuestion className="ml-1.5 h-4 w-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                            <p className="max-w-xs p-1">Khi bật, AI sẽ đóng vai trò là một gia sư, hướng dẫn bạn giải quyết vấn đề thay vì đưa ra câu trả lời ngay lập tức.</p>
                        </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Label>
              </div>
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
  
  const isInitialState = currentView === 'initial';

  return (
    <div className="flex flex-col h-screen bg-background">
      <Header />
      <main className="flex-1 container mx-auto py-4 px-4 flex flex-col">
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
                <Select value={selectedExerciseType} onValueChange={(value: ExerciseType) => setSelectedExerciseType(value)}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Chọn loại bài tập" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="multiple_choice">Trắc nghiệm</SelectItem>
                    <SelectItem value="essay">Tự luận</SelectItem>
                    <SelectItem value="fill_in_the_blank">Điền vào chỗ trống</SelectItem>
                    <SelectItem value="true_false">Đúng / Sai</SelectItem>
                    <SelectItem value="matching">Nối cột</SelectItem>
                    <SelectItem value="sorting">Sắp xếp</SelectItem>
                  </SelectContent>
                </Select>
            </div>
            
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
            <Button onClick={createExercise} disabled={!exerciseTopic.trim() || isLoading}>
              {isLoading && currentView === 'exercise' ? 'Đang tạo...' : 'Bắt đầu'}
            </Button>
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
