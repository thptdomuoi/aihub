"use server";

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAI, getGenerativeModel, GoogleAIBackend, type FunctionDeclaration } from 'firebase/ai';

const firebaseConfig = {
  apiKey: "AIzaSyDBeliQXZDzIOyVVfnKdoKi-yTMgt33its",
  authDomain: "test-f9b86.firebaseapp.com",
  projectId: "test-f9b86",
  storageBucket: "test-f9b86.firebasestorage.app",
  messagingSenderId: "853017830675",
  appId: "1:853017830675:web:b56ebdccc9219c596ba6e6"
};

let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

const ai = getAI(app, { backend: new GoogleAIBackend() });
const generativeModel = getGenerativeModel(ai, { 
    model: 'gemini-2.5-flash',
});

// Type definitions
export type Difficulty = 'Dễ' | 'Trung bình' | 'Khó';
export type ExerciseType = 'multiple_choice' | 'essay';

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface EssayQuestion {
  question: string;
  answer: string;
}

export interface Quiz {
    questions: QuizQuestion[];
}

export interface CreateExerciseOptions {
    topic: string;
    type: ExerciseType;
    difficulty: Difficulty;
    numQuestions: number;
    chatHistory?: string;
}


// Function Declarations for Gemini
const createMultipleChoiceQuiz: FunctionDeclaration = {
    name: 'createMultipleChoiceQuiz',
    description: 'Tạo một bài kiểm tra trắc nghiệm với số lượng câu hỏi, chủ đề và độ khó cho trước.',
    parameters: {
        type: 'OBJECT',
        properties: {
            questions: {
                type: 'ARRAY',
                description: 'Một mảng các câu hỏi trắc nghiệm.',
                items: {
                    type: 'OBJECT',
                    properties: {
                        question: { type: 'STRING', description: 'Nội dung câu hỏi.' },
                        options: { type: 'ARRAY', description: 'Mảng chứa 4 phương án trả lời dạng chuỗi.', items: { type: 'STRING' } },
                        answer: { type: 'STRING', description: 'Đáp án đúng (phải là một trong các phương án).' },
                        explanation: { type: 'STRING', description: 'Giải thích chi tiết tại sao đáp án lại đúng.' }
                    },
                    required: ['question', 'options', 'answer', 'explanation']
                }
            }
        },
        required: ['questions']
    }
};

const createEssayQuiz: FunctionDeclaration = {
    name: 'createEssayQuiz',
    description: 'Tạo một đề bài tự luận về một chủ đề và độ khó cho trước.',
    parameters: {
        type: 'OBJECT',
        properties: {
            question: { type: 'STRING', description: 'Nội dung đề bài tự luận.' },
            answer: { type: 'STRING', description: 'Đáp án gợi ý chi tiết cho đề bài.' }
        },
        required: ['question', 'answer']
    }
};

export async function createExercise(options: CreateExerciseOptions) {
    const { topic, type, difficulty, numQuestions, chatHistory } = options;

    const basePrompt = `Bạn là một AI chuyên tạo ra các bài tập giáo dục. Dựa trên các thông tin sau, hãy gọi công cụ phù hợp để tạo bài tập.`;
    const topicPrompt = `Chủ đề chính là: "${topic}".`;
    const contextPrompt = chatHistory ? `Hãy xem xét lịch sử trò chuyện này để có thêm ngữ cảnh: ${chatHistory}` : '';
    const typePrompt = type === 'multiple_choice'
        ? `Tạo một bài trắc nghiệm gồm ${numQuestions} câu hỏi.`
        : `Tạo một đề bài tự luận.`;
    const difficultyPrompt = `Độ khó của bài tập là: "${difficulty}".`;

    const fullPrompt = [basePrompt, topicPrompt, contextPrompt, typePrompt, difficultyPrompt].join(' ');

    try {
        const result = await generativeModel.generateContent({
            contents: [{ role: 'user', parts: [{ text: fullPrompt }] }],
            tools: [{
                functionDeclarations: [createMultipleChoiceQuiz, createEssayQuiz]
            }]
        });

        const call = result.response.functionCalls()?.[0];

        if (!call) {
            // Fallback: if the model decides to send a text response instead of calling a function
            const textResponse = result.response.text();
            return { error: `AI đã trả về văn bản thay vì tạo bài tập: "${textResponse.substring(0, 100)}..."` };
        }
        
        if (call.name === 'createMultipleChoiceQuiz') {
            return { type: 'multiple_choice', quiz: call.args as Quiz };
        } else if (call.name === 'createEssayQuiz') {
            return { type: 'essay', quiz: call.args as EssayQuestion };
        } else {
             return { error: `AI đã gọi một hàm không xác định: ${call.name}` };
        }

    } catch (e: any) {
        console.error("Error in createExercise server action:", e);
        return { error: e.message || 'An unknown error occurred' };
    }
}
