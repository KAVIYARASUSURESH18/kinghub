import { useState, useRef, useEffect } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { useGetChatHistory, useSendChatMessage } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Bot, User, Loader2, Crown } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useQueryClient } from "@tanstack/react-query";
import { getGetChatHistoryQueryKey } from "@workspace/api-client-react";

export default function Chatbot() {
  const { user } = useAuth();
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const queryClient = useQueryClient();
  const { data: history, isLoading } = useGetChatHistory();
  
  const sendMutation = useSendChatMessage({
    mutation: {
      onSuccess: () => {
        setMessage("");
        queryClient.invalidateQueries({ queryKey: getGetChatHistoryQueryKey() });
      }
    }
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [history, sendMutation.isPending]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || sendMutation.isPending) return;
    
    sendMutation.mutate({ data: { message } });
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-[calc(100vh-8rem)] max-w-4xl mx-auto bg-black/20 rounded-3xl border border-white/10 overflow-hidden relative">
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-primary/5 rounded-full blur-[100px] pointer-events-none z-0"></div>

        {/* Header */}
        <div className="p-4 border-b border-white/10 bg-white/5 backdrop-blur-md relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center p-[2px]">
              <div className="h-full w-full bg-background rounded-full flex items-center justify-center">
                <Crown className="h-5 w-5 text-primary fill-primary/20" />
              </div>
            </div>
            <div>
              <h2 className="font-bold text-white">KingBot</h2>
              <p className="text-xs text-secondary flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-secondary animate-pulse"></span> Online
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 relative z-10 custom-scrollbar">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : !history || history.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
              <Bot className="h-16 w-16 text-primary mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Welcome to KingBot</h3>
              <p className="text-sm max-w-sm text-white/70">
                I'm your personal AI assistant. Ask me for movie recommendations, game tips, course advice, or just chat!
              </p>
            </div>
          ) : (
            <>
              {history.map((msg, index) => (
                <div key={msg.id || index} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <Avatar className="h-8 w-8 shrink-0 mt-1 border border-white/10">
                    {msg.role === 'user' ? (
                      <>
                        <AvatarImage src={user?.profilePhoto || undefined} />
                        <AvatarFallback className="bg-white/10">{user?.fullName?.charAt(0) || 'U'}</AvatarFallback>
                      </>
                    ) : (
                      <AvatarFallback className="bg-gradient-to-br from-primary to-secondary">
                        <Crown className="h-4 w-4 text-white" />
                      </AvatarFallback>
                    )}
                  </Avatar>
                  <div className={`max-w-[80%] rounded-2xl p-4 shadow-md ${
                    msg.role === 'user' 
                      ? 'bg-primary text-white rounded-tr-none' 
                      : 'bg-white/10 backdrop-blur-md text-white/90 border border-white/5 rounded-tl-none'
                  }`}>
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))}
              
              {sendMutation.isPending && (
                <div className="flex gap-4">
                  <Avatar className="h-8 w-8 shrink-0 mt-1 border border-white/10">
                    <AvatarFallback className="bg-gradient-to-br from-primary to-secondary">
                      <Crown className="h-4 w-4 text-white" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="max-w-[80%] rounded-2xl rounded-tl-none p-4 bg-white/10 backdrop-blur-md border border-white/5">
                    <div className="flex space-x-1 items-center h-5">
                      <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                      <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                      <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce"></div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 bg-white/5 backdrop-blur-md border-t border-white/10 relative z-10">
          <form onSubmit={handleSubmit} className="flex gap-2 max-w-4xl mx-auto">
            <Input 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask anything..." 
              className="bg-black/20 border-white/10 text-white rounded-full h-12 px-6 focus-visible:ring-primary/50"
              disabled={sendMutation.isPending}
            />
            <Button 
              type="submit" 
              size="icon" 
              className="h-12 w-12 rounded-full bg-primary hover:bg-primary/90 shadow-[0_0_15px_rgba(108,99,255,0.4)] shrink-0"
              disabled={!message.trim() || sendMutation.isPending}
            >
              {sendMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5 ml-0.5" />}
            </Button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
