import { useState } from "react";
import { Message, useChat } from "../../context/ChatContext";
import { format } from "date-fns";
import { Trash2, Reply } from "lucide-react";
import { cn } from "../../utils/cn";

export interface MessageBubbleProps {
  message: Message;
  isMe: boolean;
  showAvatar: boolean;
  onReply: () => void;
}

export const MessageBubble = ({ message, isMe, showAvatar, onReply }: MessageBubbleProps) => {
  const { deleteMessage, messages, user } = useChat();
  // On touch devices there's no hover, so actions are revealed by tapping
  // the bubble instead. Desktop keeps the hover behaviour via group-hover,
  // this just adds a second, tap-driven way to reach the same buttons.
  const [actionsOpen, setActionsOpen] = useState(false);

  const repliedMessage = message.replyToId ? messages.find(m => m.id === message.replyToId) : null;
  const repliedSenderLabel = repliedMessage
    ? (repliedMessage.senderId === user.id ? "You" : "them")
    : null;

  const handleBubbleTap = () => {
    if (message.isDeleted) return;
    setActionsOpen((prev) => !prev);
  };

  return (
    <div className={cn("flex w-full group mb-1", isMe ? "justify-end" : "justify-start")}>
      {!isMe && showAvatar ? (
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 to-pink-600 p-[2px] mr-2 self-end">
          <div className="w-full h-full rounded-full bg-gray-900 border-2 border-black" />
        </div>
      ) : !isMe && !showAvatar ? (
        <div className="w-8 mr-2" />
      ) : null}

      <div className="flex flex-col max-w-[70%] relative">
        {repliedMessage && (
          <div className="text-[10px] text-gray-400 mb-1 ml-2 bg-gray-800/50 p-2 rounded-lg self-start border-l-2 border-gray-600 flex items-center gap-2 max-w-full truncate">
            <Reply className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">
              <span className="font-semibold text-gray-300">{repliedSenderLabel}: </span>
              {repliedMessage.isDeleted ? "Message deleted" :
                repliedMessage.type === 'image' ? "Photo" :
                  repliedMessage.type === 'audio' ? "Voice message" :
                    repliedMessage.content}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={handleBubbleTap}
          className={cn(
            "px-4 py-2 rounded-2xl break-words relative text-left",
            isMe ? "bg-blue-600 text-white rounded-br-sm" : "bg-[#262626] text-white rounded-bl-sm",
            message.isDeleted && "bg-transparent border border-red-900/50 text-gray-500 italic"
          )}
        >
          {message.isDeleted ? (
            <span>Message deleted</span>
          ) : message.type === "image" ? (
            <img src={message.content} alt="Shared" className="max-w-full rounded-lg" />
          ) : message.type === "audio" ? (
            <div className="flex items-center gap-2 min-w-[200px]">
              {/* Stop propagation so tapping the native audio controls doesn't toggle the action menu */}
              <audio
                controls
                src={message.content}
                preload="metadata"
                className="w-full h-8"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          ) : (
            <span>{message.content}</span>
          )}
        </button>

        {/* Timestamp: always visible on mobile (no hover state on touch),
            and on desktop fades in on hover like before. */}
        <span className={cn(
          "text-[10px] text-gray-500 mt-1",
          "opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity",
          isMe ? "text-right" : "text-left"
        )}>
          {Number.isFinite(message.timestamp) ? format(message.timestamp, "h:mm a") : ""}
        </span>

        {/* Actions (Reply/Delete): visible on hover (desktop) OR after a tap (touch/mobile) */}
        {!message.isDeleted && (
          <div className={cn(
            "absolute top-1/2 -translate-y-1/2 flex gap-2 transition-opacity bg-black/70 backdrop-blur rounded-full p-1.5 z-10",
            isMe ? "-left-[4.5rem]" : "-right-[4.5rem]",
            actionsOpen ? "opacity-100" : "opacity-0 sm:group-hover:opacity-100 pointer-events-none sm:group-hover:pointer-events-auto"
          )}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onReply();
                setActionsOpen(false);
              }}
              className="p-1.5 hover:text-blue-400 active:text-blue-400 text-gray-300"
              aria-label="Reply"
            >
              <Reply className="w-4 h-4" />
            </button>
            {isMe && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteMessage(message.id);
                  setActionsOpen(false);
                }}
                className="p-1.5 hover:text-red-400 active:text-red-400 text-gray-300"
                aria-label="Delete message"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
