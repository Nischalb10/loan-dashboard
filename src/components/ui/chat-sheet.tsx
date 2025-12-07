'use client';

import { useEffect, useState, FormEvent, useRef } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageCircle, Send } from "lucide-react";
import { Product } from "@/lib/types";
import { supabase } from "@/lib/supabase";
import { useUser } from "@clerk/nextjs";

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

export function ChatSheet({ product }: { product: Product }) {
  const { user } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setIsMounted(true); }, []);

  // Load History
  useEffect(() => {
    if (!user) return;
    const fetchHistory = async () => {
      const { data } = await supabase
        .from('ai_chat_messages')
        .select('*')
        .eq('product_id', product.id)
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (data) {
        setMessages(data.map(msg => ({
          id: msg.id,
          role: msg.role as 'user' | 'assistant',
          content: msg.content
        })));
      }
    };
    fetchHistory();
  }, [product.id, user]);

  // Auto-scroll logic
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const aiMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, { id: aiMsgId, role: 'assistant', content: "..." }]);

      const response = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMsg], productId: product.id })
      });

      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let accumulatedText = "";

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        const chunkValue = decoder.decode(value, { stream: !done });
        accumulatedText += chunkValue;

        setMessages(prev => prev.map(msg => 
          msg.id === aiMsgId ? { ...msg, content: accumulatedText } : msg
        ));
      }
    } catch (error) {
      console.error("Chat Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isMounted) return <Button variant="outline">Ask AI</Button>;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className="w-full gap-2 mt-4">
          <MessageCircle className="h-4 w-4" /> Ask AI
        </Button>
      </SheetTrigger>
      
      {/* Ensure the SheetContent is a flex container with full height */}
      <SheetContent className="w-[90%] sm:w-[540px] flex flex-col h-full">
        <SheetHeader>
          <SheetTitle>Chat about {product.name}</SheetTitle>
        </SheetHeader>
        
        {/* FIXED: Added explicit height calculation so scrolling works */}
        <ScrollArea className="flex-1 pr-4 mt-4 p-4 border rounded-md bg-slate-50 h-[calc(100vh-200px)]">
          {messages.length === 0 && (
            <p className="text-sm text-gray-500 text-center mt-10">
              Ask anything about interest rates, eligibility, or terms!
            </p>
          )}
          {messages.map((m) => (
            <div key={m.id} className={`mb-4 ${m.role === 'user' ? 'text-right' : 'text-left'}`}>
              <span className={`inline-block p-3 rounded-lg text-sm max-w-[85%] whitespace-pre-wrap ${
                m.role === 'user' ? 'bg-blue-600 text-white' : 'bg-white border text-gray-800'
              }`}>
                {m.content}
              </span>
            </div>
          ))}
          {isLoading && <div className="text-xs text-gray-400 mt-2">AI is generating...</div>}
          
          {/* Invisible element to auto-scroll to */}
          <div ref={scrollRef} className="pb-4" />
        </ScrollArea>

        {/* Input area stays fixed at the bottom */}
        <form onSubmit={onSubmit} className="mt-4 flex gap-2 pb-4">
          <Input 
            value={input} 
            onChange={(e) => setInput(e.target.value)} 
            placeholder="Ask a question..." 
            disabled={isLoading} 
          />
          <Button type="submit" disabled={isLoading}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}