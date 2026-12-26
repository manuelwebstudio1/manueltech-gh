"use client";

import { useEffect, useState } from "react";

type ToastTone = "success" | "error";

interface ToastMessage {
  id: number;
  text: string;
  tone: ToastTone;
}

let nextId = 1;
const listeners = new Set<(toast: ToastMessage) => void>();

export function toast(text: string, tone: ToastTone = "success") {
  const message = { id: nextId++, text, tone };
  listeners.forEach((listener) => listener(message));
}

export function Toaster() {
  const [messages, setMessages] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const listener = (message: ToastMessage) => {
      setMessages((current) => [...current, message]);
      window.setTimeout(() => {
        setMessages((current) => current.filter((item) => item.id !== message.id));
      }, 3200);
    };

    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  if (messages.length === 0) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-[70] flex w-[min(20rem,calc(100%-2rem))] flex-col gap-2">
      {messages.map((message) => (
        <p
          key={message.id}
          role="status"
          className={`rounded-2xl px-4 py-3 text-sm font-medium shadow-lg ${
            message.tone === "error" ? "bg-rose-600 text-white" : "bg-[#0B1220] text-white"
          }`}
        >
          {message.text}
        </p>
      ))}
    </div>
  );
}
