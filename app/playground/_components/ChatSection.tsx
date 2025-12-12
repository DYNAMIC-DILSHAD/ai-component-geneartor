import React, { useState, useRef, useEffect } from "react";
import { Message } from "../[projectId]/page";
import { Button } from "@/components/ui/button";
import { ArrowUp, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";

type Props = {
  messages: Message[];
  onSend: (message: string) => void;
  isLoading?: boolean;
};

function ChatSection({ messages, onSend, isLoading = false }: Props) {
  const [inputPrompt, setInputPrompt] = useState<string>("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = () => {
    console.log("Send message:", inputPrompt);
    if (!inputPrompt?.trim()) return;
    onSend(inputPrompt);
    setInputPrompt("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const markdownComponents = {
    p: ({ children }: any) => <p className="mb-2 last:mb-0">{children}</p>,
    ul: ({ children }: any) => (
      <ul className="list-disc ml-4 mb-2 space-y-1">{children}</ul>
    ),
    ol: ({ children }: any) => (
      <ol className="list-decimal ml-4 mb-2 space-y-1">{children}</ol>
    ),
    li: ({ children }: any) => <li>{children}</li>,
    strong: ({ children }: any) => (
      <strong className="font-semibold">{children}</strong>
    ),
    em: ({ children }: any) => <em className="italic">{children}</em>,
    code: ({ inline, children, ...props }: any) =>
      inline ? (
        <code
          className="bg-gray-800 bg-opacity-10 px-1.5 py-0.5 rounded text-xs font-mono"
          {...props}
        >
          {children}
        </code>
      ) : (
        <code
          className="block bg-gray-800 text-gray-100 p-3 rounded my-2 overflow-x-auto text-xs font-mono"
          {...props}
        >
          {children}
        </code>
      ),
    h1: ({ children }: any) => (
      <h1 className="text-lg font-bold mb-2 mt-3">{children}</h1>
    ),
    h2: ({ children }: any) => (
      <h2 className="text-base font-bold mb-2 mt-2">{children}</h2>
    ),
    h3: ({ children }: any) => (
      <h3 className="text-sm font-bold mb-1 mt-2">{children}</h3>
    ),
    blockquote: ({ children }: any) => (
      <blockquote className="border-l-4 border-gray-300 pl-3 italic my-2">
        {children}
      </blockquote>
    ),
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] w-96 shadow">
      {/* Message Section */}
      <div className="flex flex-col flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <p className="text-gray-400 text-center mt-10">No Message Yet</p>
        ) : (
          messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`p-3 rounded-lg max-w-[80%] ${
                  msg.role === "user"
                    ? "bg-gray-300 text-black"
                    : "bg-gray-200 text-black"
                }`}
              >
                <div className="text-sm">
                  <ReactMarkdown components={markdownComponents}>
                    {msg.content}
                  </ReactMarkdown>
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
        {isLoading && <p>Generating Response...</p>}
      </div>

      {/* Footer Section */}
      <div className="p-3 border-t flex items-center gap-2">
        <textarea
          value={inputPrompt}
          className="flex-1 resize-none border rounded-lg px-3 py-2 focus:outline-none focus:ring-2"
          placeholder="Describe your design idea"
          onChange={(e) => setInputPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
        />
        <Button
          className="cursor-pointer h-10 w-10 p-0"
          onClick={handleSendMessage}
          disabled={isLoading || !inputPrompt?.trim()}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ArrowUp className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  );
}

export default ChatSection;
