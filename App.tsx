import React, { useRef, useEffect } from "react";
import { useChat, Message } from "../../context/ChatContext";
import { MessageBubble } from "./MessageBubble";
import { ChatInput } from "./ChatInput";

export const ChatWindow = () => {
  const { messages, user, isLoading } = useChat();
  const bottomRef = useRef<HTMLDivElement>(null);
  const [replyingTo, setReplyingTo] = React.useState<Message | undefined>(undefined);

  // Messages are already filtered by context based on friendId
  const sortedMessages = [...messages].sort((a, b) => a.timestamp - b.timestamp);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [sortedMessages.length, replyingTo]);

  return (
    <div className="flex flex-col h-full bg-black">
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
        {isLoading ? (
             <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-2" />
                <p className="text-xs">Loading messages...</p>
             </div>
        ) : sortedMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 opacity-50">
             <p className="text-sm">No messages yet.</p>
             <p className="text-xs">Say Hi!</p>
          </div>
        ) : (
          sortedMessages.map((msg, index) => {
            const isMe = msg.senderId === user.id;
            const showAvatar = !isMe && (index === 0 || sortedMessages[index - 1].senderId !== msg.senderId);
            return (
              <MessageBubble
                key={msg.id}
                message={msg}
                isMe={isMe}
                showAvatar={showAvatar}
                onReply={() => setReplyingTo(msg)}
              />
            );
          })
        )}
        <div ref={bottomRef} />
      </div>
      <ChatInput replyingTo={replyingTo} onCancelReply={() => setReplyingTo(undefined)} />
    </div>
  );
};
