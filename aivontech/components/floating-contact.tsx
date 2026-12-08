"use client";

import { useState, useRef, useEffect } from "react";
import { MessageSquareText, X, Bot, Send, Minus, RefreshCcw, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { api, ApiError, type ChatSource } from "@/lib/api";
import { Logo } from "@/components/Logo";

type Message = {
  id: string;
  role: "user" | "bot";
  text: string;
  sources?: ChatSource[];
};

export function FloatingContact() {
  const [isOpen, setIsOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  // Chat State
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", role: "bot", text: "Hello! I am the AivonTech AI Sentinel. How can I assist you with your enterprise architecture or cloud deployment today?" }
  ]);
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || isTyping) return;

    const userText = inputValue.trim();
    setInputValue("");

    // Add user message optimistically
    setMessages(prev => [...prev, { id: Date.now().toString(), role: "user", text: userText }]);
    setIsTyping(true);

    try {
      const res = await api.chat.sendMessage({
        session_id: sessionId,
        message: userText,
      });
      setSessionId(res.session_id);
      setMessages(prev => [
        ...prev,
        {
          id: res.reply.id,
          role: "bot",
          text: res.reply.text,
          sources: res.sources,
        },
      ]);
    } catch (err) {
      const fallbackText =
        err instanceof ApiError
          ? err.message
          : "I couldn't reach the AI Sentinel server right now. Please try again or reach out via /contact.";
      setMessages(prev => [...prev, { id: `${Date.now()}-err`, role: "bot", text: fallbackText }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-8 right-8 z-[100] flex flex-col items-end gap-4">
      
      {/* 1. The Main Chatbot Interface Window */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ duration: 0.3, type: "spring", bounce: 0.4 }}
            className="w-[350px] sm:w-[400px] h-[500px] sm:h-[600px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden mb-4"
          >
             {/* Header */}
             <div className="w-full bg-[#1A365D] p-5 flex items-center justify-between shadow-md relative z-10">
                <div className="flex items-center gap-3">
                   <div className="relative">
                      <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center border border-white/20">
                         <Bot className="w-6 h-6 text-[#00B4D8]" />
                      </div>
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-[#1A365D]"></span>
                   </div>
                   <div>
                      <h3 className="text-white font-bold text-sm tracking-wide">AivonTech Sentinel</h3>
                      <p className="text-blue-200 text-xs font-light tracking-widest flex items-center gap-1">
                         <Zap className="w-3 h-3 text-[#00B4D8]" /> AI ONLINE
                      </p>
                   </div>
                </div>
                <div className="flex items-center gap-2">
                   <button 
                     type="button"
                     onClick={() => {
                       setSessionId(undefined);
                       setMessages([{ id: "1", role: "bot", text: "Conversation reset. How can I assist you now?" }]);
                     }}
                     className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/70 hover:text-white transition-colors"
                     title="Reset Chat"
                     aria-label="Reset conversation"
                   >
                      <RefreshCcw className="w-4 h-4" />
                   </button>
                   <button 
                     type="button"
                     onClick={() => setIsChatOpen(false)}
                     aria-label="Minimize chat"
                     className="w-8 h-8 rounded-full bg-white/5 hover:bg-red-500/80 flex items-center justify-center text-white/70 hover:text-white transition-colors"
                   >
                      <Minus className="w-5 h-5" />
                   </button>
                </div>
             </div>

             {/* Message Feed Canvas */}
             <div className="flex-1 bg-slate-50 p-5 overflow-y-auto flex flex-col gap-4 relative custom-scrollbar">
                {/* Background watermark */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none">
                  <Logo variant="icon" className="w-36 h-36" alt="" />
                </div>

                {messages.map((msg) => (
                   <div 
                     key={msg.id} 
                     className={cn(
                        "max-w-[85%] rounded-2xl p-4 text-sm relative z-10 leading-relaxed whitespace-pre-line",
                        msg.role === "user" 
                           ? "bg-[#1A365D] text-white rounded-br-sm self-end shadow-md" 
                           : "bg-white border border-slate-200 text-slate-700 rounded-bl-sm self-start shadow-sm"
                     )}
                   >
                     <p>{msg.text}</p>
                     {msg.sources && msg.sources.length > 0 && (
                       <div className="mt-2.5 pt-2 border-t border-slate-100 flex flex-wrap gap-1.5">
                         {msg.sources.map((src) => (
                           <Link
                             key={src.path + src.title}
                             href={src.path}
                             className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#00B4D8]/10 text-[#1A365D] hover:bg-[#00B4D8]/20 transition-colors"
                           >
                             {src.title}
                           </Link>
                         ))}
                       </div>
                     )}
                   </div>
                ))}
                
                {/* Typing Indicator */}
                {isTyping && (
                   <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm p-4 self-start shadow-sm flex items-center gap-1.5 w-16 h-10 relative z-10">
                      <motion.div animate={{y: [0, -5, 0]}} transition={{repeat: Infinity, duration: 0.6, delay: 0}} className="w-2 h-2 rounded-full bg-slate-400"></motion.div>
                      <motion.div animate={{y: [0, -5, 0]}} transition={{repeat: Infinity, duration: 0.6, delay: 0.2}} className="w-2 h-2 rounded-full bg-slate-400"></motion.div>
                      <motion.div animate={{y: [0, -5, 0]}} transition={{repeat: Infinity, duration: 0.6, delay: 0.4}} className="w-2 h-2 rounded-full bg-slate-400"></motion.div>
                   </div>
                )}
                <div ref={messagesEndRef} />
             </div>

             {/* Input Area */}
             <div className="p-4 bg-white border-t border-slate-100">
                <form onSubmit={handleSendMessage} className="relative flex items-center">
                   <input
                     type="text"
                     value={inputValue}
                     onChange={(e) => setInputValue(e.target.value)}
                     placeholder="Type your message..."
                     disabled={isTyping}
                     className="w-full bg-slate-50 border border-slate-200 rounded-full py-3.5 pl-5 pr-14 text-sm focus:outline-none focus:border-[#00B4D8] focus:ring-4 focus:ring-[#00B4D8]/10 transition-all text-slate-700 disabled:opacity-50 font-medium"
                   />
                   <button 
                     type="submit"
                     disabled={!inputValue.trim() || isTyping}
                     aria-label="Send message"
                     className="absolute right-2 w-9 h-9 rounded-full bg-[#1A365D] text-white flex items-center justify-center hover:bg-[#00B4D8] transition-colors disabled:opacity-50 disabled:hover:bg-[#1A365D]"
                   >
                      <Send className="w-4 h-4 ml-0.5" />
                   </button>
                </form>
                <div className="text-center mt-2 text-[10px] text-slate-400 font-medium">
                  AivonTech AI can make mistakes. Verify important info.
                </div>
             </div>

          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Expanded Options Menu (Only show if Chat is closed) */}
      <AnimatePresence>
        {isOpen && !isChatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-4 mb-2 relative"
          >
            {/* WhatsApp Button */}
            <div className="flex items-center gap-4 group justify-end">
               <span className="px-3 py-1.5 bg-white text-slate-700 font-bold text-xs rounded-lg shadow-lg border border-slate-100 opacity-0 group-hover:opacity-100 transition-opacity translate-x-2 group-hover:translate-x-0 duration-300">
                  WhatsApp Support
               </span>
               <a 
                 href="https://wa.me/923704570873"
                 target="_blank" 
                 rel="noopener noreferrer"
                 aria-label="WhatsApp Support (+92 370 4570873)"
                 className="w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white flex items-center justify-center shadow-xl shadow-[#25D366]/30 transition-transform hover:scale-110 active:scale-95"
               >
                 <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
                 </svg>
               </a>
            </div>

            {/* AI Chatbot Button */}
            <div className="flex items-center gap-4 group justify-end">
               <span className="px-3 py-1.5 bg-white text-slate-700 font-bold text-xs rounded-lg shadow-lg border border-slate-100 opacity-0 group-hover:opacity-100 transition-opacity translate-x-2 group-hover:translate-x-0 duration-300">
                  AI Support Agent
               </span>
               <button 
                 type="button"
                 aria-label="Open AI Support Agent"
                 onClick={() => {
                   setIsOpen(false);
                   setIsChatOpen(true);
                 }}
                 className="w-14 h-14 rounded-full bg-gradient-to-tr from-blue-600 to-[#00B4D8] text-white flex items-center justify-center shadow-xl shadow-[#00B4D8]/30 transition-transform hover:scale-110 active:scale-95"
               >
                 <Bot className="w-7 h-7" />
               </button>
            </div>
            
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Toggle Button (Hide if Chat is open) */}
      {!isChatOpen && (
        <button
          type="button"
          aria-label={isOpen ? "Close support menu" : "Open support options"}
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 z-50 relative",
            isOpen ? "bg-slate-800 text-white shadow-slate-900/50 rotate-90" : "bg-[#1A365D] hover:bg-[#0c1f3a] text-white shadow-[#1A365D]/40"
          )}
        >
          {isOpen ? (
             <X className="w-7 h-7 transition-opacity" />
          ) : (
             <div className="relative">
                <MessageSquareText className="w-7 h-7" />
                {/* Notification ping */}
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-[#1A365D]"></span>
             </div>
          )}
        </button>
      )}

    </div>
  );
}
