import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
  X, 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  HelpCircle, 
  Copy, 
  Check, 
  RefreshCw, 
  Minimize2, 
  Maximize2,
  ChevronDown,
  Layers,
  Ship,
  DollarSign,
  ShieldCheck,
  Package
} from 'lucide-react';
import Markdown from 'react-markdown';
import { ChatMessage, Currency, InvoiceMetadata, OrderSummary } from '../types';

interface Props {
  isOpen: boolean;
  onToggle: () => void;
  summary: OrderSummary;
  currency: Currency;
  metadata: InvoiceMetadata;
  onOpenSpecsModal?: () => void;
  onOpenExportModal?: () => void;
}

const INITIAL_SUGGESTIONS = [
  { label: 'Carton Packing & Pcs', query: 'How many cups fit in one carton for each size from 3oz to 9oz, and how is carton CBM calculated?' },
  { label: 'Shipping & Delivery', query: 'How long does sea freight to Riyadh take and what is the transit route?' },
  { label: 'Payment Terms', query: 'What are the payment terms, deposit requirement, and accepted currencies?' },
  { label: 'Paper Cup Specs', query: 'What are the technical specs, paper GSM, and packing counts for 8oz vs 12oz cups?' },
  { label: 'Explain Current Quote', query: 'Can you explain the breakdown of my current order quotation and CBM volume?' },
  { label: 'Container Capacity', query: 'How many paper cup cartons fit in a 20ft vs 40ft HQ container?' },
  { label: 'MOQ & Custom Printing', query: 'What is the MOQ for custom logo branding and food-grade certifications?' },
];

export const CustomerChatModal: React.FC<Props> = ({
  isOpen,
  onToggle,
  summary,
  currency,
  metadata,
  onOpenSpecsModal,
  onOpenExportModal,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-1',
      role: 'assistant',
      content: `### Welcome to PUCH AI 👋
I am **PUCH AI**, your dedicated procurement intelligence assistant for **${metadata.supplier.name}** and **${metadata.client.company}**.

Ask me any questions regarding:
- 📦 **Paper cup specs & dimensions** (3oz to 22oz)
- 💰 **Unit pricing, factory subtotal & landed cost to ${metadata.client.destination}**
- 🚢 **Sea freight rates, CBM volume & container loading**
- ⏱️ **Production lead times & payment terms (${metadata.production.depositRequirementPercent}% deposit / ${metadata.production.balanceRequirementPercent}% balance)**

How can PUCH AI assist your order today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom of message list
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
    }
  }, [isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputQuery).trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputQuery('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          currentOrder: summary,
          metadata,
          currency,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();
      const replyContent = data.reply || 'Thank you for your question. Please let us know if you need further specifications.';

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        content: replyContent,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      console.error('Chat error:', err);
      const fallbackMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `I had trouble connecting to the live assistant server, but here is standard factory information:
- **Supplier**: ${metadata.supplier.name}
- **Destination**: ${metadata.client.destination}
- **Sea Freight**: $${metadata.shipping.seaFreightRatePerCbmUsd.toFixed(2)} USD / CBM
- **Lead Time**: ${metadata.production.leadTimeWorkingDays} working days
- **Payment**: ${metadata.production.depositRequirementPercent}% deposit / ${metadata.production.balanceRequirementPercent}% balance`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: true,
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content: `Chat history cleared. I'm **PUCH AI**. How can I help you with paper cup specifications, container capacities, or landed costs to **${metadata.client.destination}**?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  return (
    <>
      {/* FLOATING LAUNCHER BUTTON (Bottom-Right) */}
      <div className="fixed bottom-5 right-5 z-40 flex items-center">
        {!isOpen && (
          <button
            id="chatbot-launcher-btn"
            type="button"
            onClick={onToggle}
            className="group relative flex items-center space-x-2.5 px-4 py-3 bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-600 hover:to-indigo-600 text-white rounded-full shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer border border-blue-400/30"
            aria-label="Open PUCH AI Assistant"
          >
            <div className="relative">
              <MessageSquare className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-blue-900 animate-pulse" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs font-black tracking-wide leading-tight flex items-center space-x-1">
                <span>PUCH AI</span>
                <Sparkles className="w-3 h-3 text-amber-300 fill-amber-300" />
              </span>
              <span className="text-[10px] text-blue-200 leading-none">Instant Answers</span>
            </div>
          </button>
        )}
      </div>

      {/* CHAT MODAL / DRAWER WINDOW */}
      {isOpen && (
        <div
          id="customer-chatbot-modal"
          className={`fixed z-50 transition-all duration-200 flex flex-col shadow-2xl border border-slate-700/50 backdrop-blur-md ${
            isExpanded
              ? 'inset-4 sm:inset-10 bg-slate-900/98 rounded-2xl'
              : 'bottom-4 right-4 sm:bottom-6 sm:right-6 w-[calc(100vw-2rem)] sm:w-[460px] h-[640px] max-h-[calc(100vh-3rem)] bg-slate-900/98 rounded-2xl'
          }`}
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-slate-950/80 border-b border-slate-800 rounded-t-2xl flex items-center justify-between shrink-0">
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-inner font-black text-xs">
                PUCH
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <h3 className="text-sm font-black text-white tracking-tight">
                    PUCH AI
                  </h3>
                  <span className="bg-blue-500/20 text-blue-300 text-[10px] font-mono font-semibold px-1.5 py-0.2 rounded border border-blue-400/30">
                    Procurement AI
                  </span>
                  <span className="w-2 h-2 bg-emerald-400 rounded-full" />
                </div>
                <p className="text-[11px] text-slate-400">
                  {metadata.client.company} • Factory & Logistics Support
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-1">
              <button
                type="button"
                onClick={handleResetChat}
                title="Restart conversation"
                className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                title={isExpanded ? 'Restore size' : 'Maximize chat'}
                className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer hidden sm:block"
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={onToggle}
                title="Close chat"
                className="p-1.5 text-slate-400 hover:text-white hover:bg-red-500/20 hover:text-red-400 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Live Order Context Banner */}
          <div className="px-3.5 py-2 bg-blue-950/40 border-b border-blue-900/30 flex items-center justify-between text-[11px] text-blue-200 shrink-0">
            <div className="flex items-center space-x-2 truncate">
              <Package className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span className="truncate">
                Active Order: <strong className="text-white font-mono">{summary.totalQuantity.toLocaleString()} pcs</strong> ({summary.totalCbm.toFixed(1)} CBM • {currency.symbol} {summary.totalLandedLocal.toLocaleString(undefined, { maximumFractionDigits: 0 })})
              </span>
            </div>
            <div className="flex items-center space-x-1 shrink-0 ml-2">
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                {currency.code}
              </span>
            </div>
          </div>

          {/* Chat Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm scrollbar-thin scrollbar-thumb-slate-700">
            {messages.map((msg) => {
              const isAssistant = msg.role === 'assistant';

              return (
                <div
                  key={msg.id}
                  className={`flex items-start space-x-2.5 ${
                    isAssistant ? 'justify-start' : 'justify-end'
                  }`}
                >
                  {isAssistant && (
                    <div className="w-7 h-7 rounded-lg bg-blue-600/30 border border-blue-500/40 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`relative max-w-[88%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                      isAssistant
                        ? 'bg-slate-800/90 text-slate-100 border border-slate-700/70 rounded-tl-sm'
                        : 'bg-blue-600 text-white rounded-tr-sm shadow-md'
                    }`}
                  >
                    {isAssistant ? (
                      <div className="space-y-2 text-slate-200 markdown-body">
                        <Markdown
                          components={{
                            h3: ({ node, ...props }) => (
                              <h3 className="font-bold text-white text-xs sm:text-sm mb-1 text-blue-300" {...props} />
                            ),
                            ul: ({ node, ...props }) => (
                              <ul className="list-disc pl-4 space-y-1 my-1 text-slate-300" {...props} />
                            ),
                            ol: ({ node, ...props }) => (
                              <ol className="list-decimal pl-4 space-y-1 my-1 text-slate-300" {...props} />
                            ),
                            li: ({ node, ...props }) => <li className="text-slate-200" {...props} />,
                            strong: ({ node, ...props }) => <strong className="font-bold text-white" {...props} />,
                            p: ({ node, ...props }) => <p className="my-1 text-slate-200 leading-normal" {...props} />,
                          }}
                        >
                          {msg.content}
                        </Markdown>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    )}

                    <div
                      className={`flex items-center justify-between mt-2 pt-1 border-t ${
                        isAssistant ? 'border-slate-700 text-slate-400' : 'border-blue-500/40 text-blue-200'
                      } text-[10px]`}
                    >
                      <span>{msg.timestamp}</span>
                      {isAssistant && (
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(msg.id, msg.content)}
                          className="flex items-center space-x-1 hover:text-white transition-colors cursor-pointer ml-3"
                          title="Copy response"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {!isAssistant && (
                    <div className="w-7 h-7 rounded-lg bg-blue-500 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-start space-x-2.5">
                <div className="w-7 h-7 rounded-lg bg-blue-600/30 border border-blue-500/40 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4 animate-spin" />
                </div>
                <div className="bg-slate-800/90 border border-slate-700/70 rounded-2xl rounded-tl-sm px-4 py-3 text-slate-300 text-xs flex items-center space-x-2">
                  <div className="flex space-x-1">
                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" />
                  </div>
                  <span className="text-slate-400 text-xs">PUCH AI is analyzing factory specs & logistics...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Prompts Bar */}
          <div className="px-3.5 py-2 bg-slate-950/60 border-t border-slate-800 shrink-0">
            <div className="flex items-center space-x-1.5 mb-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Suggested Customer Inquiries</span>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {INITIAL_SUGGESTIONS.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSendMessage(item.query)}
                  disabled={isLoading}
                  className="whitespace-nowrap px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-blue-600 hover:text-white text-slate-300 text-[11px] font-medium border border-slate-700/80 transition-all cursor-pointer disabled:opacity-50"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Input & Action Bar */}
          <div className="p-3 bg-slate-950 border-t border-slate-800 rounded-b-2xl shrink-0">
            <div className="relative flex items-end bg-slate-900 border border-slate-700 focus-within:border-blue-500 rounded-xl p-1.5 transition-colors">
              <textarea
                ref={inputRef}
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about paper cup specs, freight, MOQ, pricing..."
                rows={1}
                disabled={isLoading}
                className="w-full bg-transparent text-slate-100 placeholder-slate-500 text-xs sm:text-sm px-2 py-1.5 focus:outline-none resize-none max-h-24 min-h-[36px]"
              />
              <button
                type="button"
                onClick={() => handleSendMessage()}
                disabled={!inputQuery.trim() || isLoading}
                className="p-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-600 text-white transition-colors cursor-pointer shrink-0 ml-1"
                title="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center justify-between mt-2 px-1 text-[10px] text-slate-500">
              <span>Press <kbd className="bg-slate-800 px-1 py-0.5 rounded text-slate-400">Enter</kbd> to send</span>
              <div className="flex items-center space-x-2">
                {onOpenSpecsModal && (
                  <button
                    type="button"
                    onClick={onOpenSpecsModal}
                    className="text-blue-400 hover:underline cursor-pointer"
                  >
                    View Specs Matrix
                  </button>
                )}
                {onOpenExportModal && (
                  <>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={onOpenExportModal}
                      className="text-blue-400 hover:underline cursor-pointer"
                    >
                      Export Pro-Forma Quote
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
