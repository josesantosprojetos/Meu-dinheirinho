"use client";

import { useState, useRef, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Paperclip, Send, BrainCircuit } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { useUser } from "@/firebase";
import { Message, chat } from "@/ai/flows/chat-flow";
import { Logo } from "../logo";

export function AIChatView() {
  const { user } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const userAvatarUrl = user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName || 'U'}&background=random`;

  const handleSend = async () => {
    if (input.trim() === "") return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await chat({
        history: messages,
        message: input,
      });
      const assistantMessage: Message = { role: "assistant", content: response };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("AI chat error:", error);
      const errorMessage: Message = {
        role: "assistant",
        content: "Desculpe, ocorreu um erro ao me comunicar com a IA. Tente novamente.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
        if (viewport) {
            viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [messages]);

  return (
    <Card className="h-[75vh] flex flex-col">
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <BrainCircuit className="h-6 w-6 text-primary" />
                <span>Chat com IA</span>
            </CardTitle>
            <CardDescription>
                Use este espaço para refinar seus prompts, planejar novas funcionalidades ou tirar dúvidas sobre o app.
            </CardDescription>
        </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden">
        <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
          <div className="space-y-6">
            {messages.length === 0 && (
                <div className="text-center text-muted-foreground">
                    <p>Comece a conversa! Como posso ajudar a moldar seu app hoje?</p>
                </div>
            )}
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex items-start gap-3 ${
                  message.role === "user" ? "justify-end" : ""
                }`}
              >
                {message.role === "assistant" && (
                  <Avatar className="h-8 w-8 border">
                    <AvatarImage src="https://i.imgur.com/ChdDsZb.png" alt="AI" />
                    <AvatarFallback>IA</AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={`max-w-xs md:max-w-md lg:max-w-2xl rounded-lg px-4 py-3 text-sm ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`}
                >
                  {message.content}
                </div>
                {message.role === "user" && (
                  <Avatar className="h-8 w-8 border">
                    <AvatarImage src={userAvatarUrl} alt={user?.displayName || "User"} />
                    <AvatarFallback>{user?.displayName?.charAt(0) || 'U'}</AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
             {isLoading && (
              <div className="flex items-start gap-3">
                <Avatar className="h-8 w-8 border">
                    <AvatarImage src="https://i.imgur.com/ChdDsZb.png" alt="AI" />
                    <AvatarFallback>IA</AvatarFallback>
                </Avatar>
                <div className="max-w-xs md:max-w-md lg:max-w-2xl rounded-lg px-4 py-3 text-sm bg-muted flex items-center gap-2">
                    <span className="h-2 w-2 bg-foreground rounded-full animate-pulse delay-0"></span>
                    <span className="h-2 w-2 bg-foreground rounded-full animate-pulse delay-150"></span>
                    <span className="h-2 w-2 bg-foreground rounded-full animate-pulse delay-300"></span>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
        <div className="p-4 border-t">
          <div className="relative">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && !isLoading && handleSend()}
              placeholder="Digite sua mensagem aqui..."
              className="pr-24"
              disabled={isLoading}
            />
            <div className="absolute inset-y-0 right-2 flex items-center gap-2">
              <Button type="button" size="icon" variant="ghost" disabled>
                <Paperclip className="h-5 w-5" />
                <span className="sr-only">Anexar arquivo</span>
              </Button>
              <Button type="button" size="icon" variant="default" onClick={handleSend} disabled={isLoading}>
                <Send className="h-5 w-5" />
                <span className="sr-only">Enviar</span>
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
