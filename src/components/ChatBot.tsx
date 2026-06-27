import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, Sparkles, HelpCircle } from 'lucide-react';
import { ChatMessage } from '../types';

interface ChatBotProps {
  onSuggestAccessibility?: () => void;
  onAutoSelectPickup?: (id: string) => void;
  onSimulatorCommand?: (cmd: string) => void;
}

export default function ChatBot({
  onSuggestAccessibility,
  onAutoSelectPickup,
  onSimulatorCommand
}: ChatBotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init',
      senderId: 'ai',
      senderRole: 'ai',
      text: 'مرحباً بك في مساعد التنقّل لخدمات "وصلني"! كيف يمكنني مساعدتك كطالب أو سائق في دمشق اليوم؟\n\nيمكنك الاستفسار عن خطوط النقل الجامعي المتاحة، كلفة الاشتراك الفصلي أو الشهري، أو طلب تفعيل إعانات الحركة لذوي الاحتياجات الخاصة.',
      createdAt: new Date().toISOString()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const studentMsg: ChatMessage = {
      id: `chat-${Date.now()}`,
      senderId: 'student_user',
      senderRole: 'student',
      text: inputValue,
      createdAt: new Date().toISOString()
    };

    setMessages(prev => [...prev, studentMsg]);
    const query = inputValue.toLowerCase();
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      let responseText = '';
      
      // Local smart routing heuristics matching user terms
      if (query.includes('wheelchair') || query.includes('disabled') || query.includes('إعاقة') || query.includes('كرسي') || query.includes('مساعدة') || query.includes('احتياج')) {
        responseText = 'منظومة "وصلني" تدعم وتفعّل أولوية تذليل العقبات تلقائياً. تم تأكيد وجود حافلة فئة (Hyundai County) مجهزة برافعة هيدروليكية خلفية متجهة من كفرسوسة إلى تجمع هندسة الهمك والعلوم الإنسانية في تمام الـ 08:30 صباحاً. قمنا بعمل إشارة مرجعية في ملف صعودك المباشر لمساعدة السائق.';
        if (onSuggestAccessibility) onSuggestAccessibility();
      } else if (query.includes('jaramana') || query.includes('جرمانا') || query.includes('باص') || query.includes('حافلة')) {
        responseText = 'تتوفر رحلتين نشطتين من تجمع مواقف جرمانا (شارع حدائق الروضة) باتجاه تجمع كليات البرامكة والهمك اليوم. تنطلق الحافلة المدعومة الأولى عند الـ 08:30 صباحاً عبر طريق المتحلق الجنوبي لتجنب زحام وسط المدينة. هل تود تثبيت حجز مقعدك؟';
        if (onAutoSelectPickup) onAutoSelectPickup('p6'); // Select Jaramana pickup automatically
      } else if (query.includes('mazzeh') || query.includes('مزة')) {
        responseText = 'هناك نقطة صعود معتمدة في المزة (جانب أوتوستراد المزة - حزام ذهبي). الحافلة المخصصة لخط المزة والبرامكة ستصل محطة تجمع المزة خلال ١٢ دقيقة حالياً. يمكنك التوجه للموقف لتأكيد الـ QR.';
        if (onAutoSelectPickup) onAutoSelectPickup('p1');
      } else if (query.includes('price') || query.includes('cost') || query.includes('سعر') || query.includes('اشتراك') || query.includes('شحن') || query.includes('دفع')) {
        responseText = 'كلفة رحلة الطالب المدعومة المنفردة على الحافلات الرسمية هي 1,500 ليرة سورية فقط. الاشتراك غير المحدود الشهري هو 25,000 ليرة سورية. كما يتوفر حسم إضافي بنسبة 25% للاشتراكات الفصلية السنوية للطلبة المسجلين حركياً.';
      } else if (query.includes('reroute') || query.includes('traffic') || query.includes('زحمة') || query.includes('طريق') || query.includes('اختناق')) {
        responseText = 'تم تحليل التدفق المروري اللحظي لدمشق: يوجد بطء مروري معتاد قرب مستديرة باب مصلى. قمنا بتوجيه وإعادة جدولة حركة باص جرمانا الالتفافية عبر خط مسار الميدان لتلافي التأخير.';
        if (onSimulatorCommand) onSimulatorCommand('trigger-reroute');
      } else {
        responseText = 'تم فحص مسار سفرك المعتاد وتطبيقه على خطوط دمشق الشاغلة اليوم. أفضل خيار متوفر يوصلك لتجمع الكليات مباشرة دون الاضطرار لتبديل وسيلتي نقل، موفراً حوالي ٣٥ دقيقة من زمن الرحلة الكلي اليومي.';
      }

      const aiMsg: ChatMessage = {
        id: `chat-ai-${Date.now()}`,
        senderId: 'ai',
        senderRole: 'ai',
        text: responseText,
        createdAt: new Date().toISOString()
      };

      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1200);
  };

  const templates = [
    { text: 'كلفة الاشتراك والرحلات المدعومة؟ 💳', query: 'أريد معرفة كلفة الرحلة وبطاقة الاشتراك' },
    { text: 'باصات جرمانا النشطة حالياً؟ 🚌', query: 'هل يوجد حافلة نشطة من جرمانا اليوم' },
    { text: 'أحتاج لمساعدة حركة (♿)', query: 'أحتاج مساعدة حركة لذوي الاحتياجات' },
  ];

  return (
    <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl flex flex-col h-[400px] overflow-hidden shadow-2xl text-right font-sans">
      {/* Bot Header */}
      <div className="bg-black px-4 py-3 border-b border-neutral-900 flex items-center justify-between flex-row-reverse">
        <div className="flex items-center gap-2 flex-row-reverse">
          <div className="p-1.5 bg-orange-500/10 rounded-lg border border-orange-500/20">
            <Bot className="w-4 h-4 text-accent-orange" />
          </div>
          <div className="text-right">
            <h4 className="text-xs font-sans font-bold uppercase tracking-wider text-neutral-100 flex items-center gap-1 justify-end">
               مساعد التنقّل من "وصلني"
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            </h4>
            <p className="text-[10px] text-neutral-500">منظومة الإرشاد الدائم والمستمر للطريق</p>
          </div>
        </div>
      </div>

      {/* Message Output Viewport */}
      <div className="flex-1 p-3 overflow-y-auto space-y-2.5 bg-[#080808]/40">
        {messages.map((msg) => {
          const isAI = msg.senderRole === 'ai';
          return (
            <div 
              key={msg.id} 
              className={`flex items-start gap-2 max-w-[85%] ${isAI ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
            >
              <div className={`p-1.5 rounded-lg shrink-0 ${isAI ? 'bg-orange-500/10 text-accent-orange border border-orange-500/20' : 'bg-neutral-800 text-neutral-400'}`}>
                {isAI ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
              </div>
              <div className={`p-2.5 rounded-xl text-xs whitespace-pre-wrap leading-relaxed ${
                isAI ? 'bg-black text-neutral-200 border border-neutral-900 text-right' : 'bg-accent-orange text-neutral-950 font-medium'
              }`}>
                {msg.text}
              </div>
            </div>
          );
        })}
        {isTyping && (
          <div className="flex items-start gap-2 ml-auto max-w-[85%] flex-row-reverse">
            <div className="p-1.5 rounded-lg bg-orange-500/10 text-accent-orange border border-orange-500/20 shrink-0">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="bg-black text-neutral-400 p-2.5 rounded-xl text-xs border border-neutral-900 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-neutral-500 animate-bounce" style={{ animationDelay: '0ms' }}></span>
              <span className="w-1.5 h-1.5 rounded-full bg-neutral-500 animate-bounce" style={{ animationDelay: '150ms' }}></span>
              <span className="w-1.5 h-1.5 rounded-full bg-neutral-500 animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Suggested chips */}
      <div className="px-3 py-1.5 bg-black/60 border-t border-neutral-900 flex gap-1.5 overflow-x-auto justify-end flex-row-reverse">
        {templates.map((t, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              setInputValue(t.query);
            }}
            className="text-[10px] text-accent-orange hover:text-orange-300 bg-orange-500/5 hover:bg-orange-500/15 px-2.5 py-1 rounded-full border border-orange-500/20 transition-all whitespace-nowrap cursor-pointer"
          >
            {t.text}
          </button>
        ))}
      </div>

      {/* Inputs Form */}
      <form onSubmit={handleSend} className="p-2 bg-black border-t border-neutral-900 flex gap-2 flex-row-reverse">
        <input 
          type="text" 
          placeholder="اطرح استفساراً حول مواعيد الباصات، أو أسعار تذاكر الصعود..."
          className="flex-1 bg-[#0b0b0b] border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-accent-orange transition-all text-right"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />
        <button 
          type="submit"
          className="bg-accent-orange hover:bg-orange-600 text-neutral-950 rounded-lg px-3 py-1.5 flex items-center justify-center transition-all cursor-pointer"
        >
          <Send className="w-3.5 h-3.5 text-neutral-950" strokeWidth={3} />
        </button>
      </form>
    </div>
  );
}
