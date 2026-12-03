import { useRef, useState } from 'react';
import { Bot, PlugZap, Send, Sparkles, User } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useToast } from '../../hooks/useToast';
import { studentService } from '../../services/studentService';
import { formatDateShort } from '../../utils/formatters';

const SAMPLE_PROMPTS = [
  'Analyze my skills for a Full Stack Engineer role',
  'What projects should I highlight on my resume?',
  'Suggest a 4-week placement preparation plan',
];

export function StudentAssistantPage() {
  const { showToast } = useToast();
  const bottomRef = useRef(null);

  const [messages, setMessages] = useState([
    {
      id: 'sys-init',
      sender: 'assistant',
      status: 'NOT_CONNECTED',
      text: 'Welcome to the CareerOS AI Career Assistant interface. This chat workspace is wired to POST /api/student/ai/assistant and awaits connection to the AI/ML teammate’s model service.',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [connectionState, setConnectionState] = useState({
    connected: false,
    endpoint: 'POST /api/student/ai/assistant',
  });

  const sendMessage = async (textToSend) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    const userMsg = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const response = await studentService.sendAssistantMessage(trimmed);
      setConnectionState({
        connected: Boolean(response.connected),
        endpoint: response.integrationEndpoint || 'POST /api/student/ai/assistant',
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'assistant',
          status: response.status || 'NOT_CONNECTED',
          text: response.reply,
          timestamp: response.timestamp || new Date().toISOString(),
        },
      ]);
      window.setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    } catch (err) {
      showToast({
        title: 'Assistant endpoint error',
        message: err.message,
        type: 'error',
      });
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Career Assistant"
        description="Interactive chat workspace prepared for the AI/ML teammate’s Career Assistant API."
        badge={
          <Badge variant={connectionState.connected ? 'success' : 'purple'}>
            <PlugZap className="w-3.5 h-3.5" />
            {connectionState.connected ? 'AI API Connected' : 'Integration Ready (Not Connected)'}
          </Badge>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Chat Panel */}
        <div className="card-surface lg:col-span-3 flex flex-col h-[560px] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-violet-100 text-[#7C3AED] flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#111827]">CareerOS Assistant Bridge</p>
                <p className="text-[11px] font-mono text-[#64748B]">{connectionState.endpoint}</p>
              </div>
            </div>
            <Badge variant="neutral">{messages.length} Messages</Badge>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      isUser ? 'bg-[#2563EB] text-white' : 'bg-violet-50 text-[#7C3AED]'
                    }`}
                  >
                    {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <div
                    className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isUser
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#F8FAFC] border border-[#E2E8F0] text-[#111827]'
                    }`}
                  >
                    {!isUser && msg.status && (
                      <div className="mb-1.5">
                        <Badge variant={msg.status === 'CONNECTED' ? 'success' : 'warning'}>
                          Status: {msg.status}
                        </Badge>
                      </div>
                    )}
                    <p>{msg.text}</p>
                    <p
                      className={`mt-1.5 text-[10px] ${
                        isUser ? 'text-blue-100' : 'text-[#64748B]'
                      }`}
                    >
                      {formatDateShort(msg.timestamp)}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-[#E2E8F0] bg-white flex items-center gap-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Send a test prompt to the AI Career Assistant integration endpoint..."
              className="flex-1 px-4 py-2.5 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
            <Button type="submit" variant="primary" disabled={sending || !input.trim()}>
              <Send className="w-4 h-4" />
              {sending ? 'Sending...' : 'Send'}
            </Button>
          </form>
        </div>

        {/* Integration Info & Quick Prompts */}
        <div className="card-surface p-5 space-y-5 h-fit">
          <div>
            <h2 className="text-sm font-semibold text-[#111827] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#7C3AED]" />
              AI/ML Handoff Contract
            </h2>
            <p className="mt-2 text-xs text-[#64748B] leading-relaxed">
              No synthetic AI advice is generated here. Messages are routed to the CareerOS
              assistant endpoint and await live AI model connection.
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#111827]">Sample Prompts</p>
            {SAMPLE_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                disabled={sending}
                className="w-full text-left p-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-blue-50/60 hover:border-blue-200 text-xs text-[#111827] transition cursor-pointer disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
