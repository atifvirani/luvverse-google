import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Message, Settings } from '../types';
import { SendIcon, MicrophoneIcon, HeartIcon, ArrowLeftIcon, VerticalDotsIcon } from '../components/icons/Icons';
import FloatingHearts from '../components/FloatingHearts';
import { db } from '../services/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, Timestamp } from "firebase/firestore";

interface ChatRoomProps {
    settings: Settings;
}

const TypingIndicator: React.FC = () => (
  <div className="flex items-center space-x-1">
    <span className="typing-dot"></span>
    <span className="typing-dot" style={{ animationDelay: '0.2s' }}></span>
    <span className="typing-dot" style={{ animationDelay: '0.4s' }}></span>
  </div>
);

const ChatRoom: React.FC<ChatRoomProps> = ({ settings }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false); // Can be used for real-time typing indicator later
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!settings.roomId) return;
    
    const messagesCol = collection(db, "chatRooms", settings.roomId, "messages");
    const q = query(messagesCol, orderBy("timestamp"));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const fetchedMessages: Message[] = [];
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            fetchedMessages.push({
                id: doc.id,
                text: data.text,
                sender: data.senderId === settings.userName ? 'user' : 'partner',
                senderId: data.senderId,
                timestamp: data.timestamp,
            });
        });
        setMessages(fetchedMessages);
    });

    return () => unsubscribe();
  }, [settings.roomId, settings.userName]);

  useEffect(scrollToBottom, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '' || !settings.roomId) return;
    
    const messagesCol = collection(db, "chatRooms", settings.roomId, "messages");
    
    await addDoc(messagesCol, {
        text: newMessage.trim(),
        senderId: settings.userName,
        timestamp: serverTimestamp()
    });

    setNewMessage('');
  };
  
  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return '';
    const date = (timestamp as Timestamp).toDate();
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div className="h-screen w-full flex flex-col bg-gradient-to-br from-[#ff9ec4] via-[#a88beb] to-[#4e1b69] font-sans relative overflow-hidden text-white">
      <style>{`
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 5px #ff9ec4, 0 0 10px #ff9ec4, 0 0 15px #ff9ec4; }
          50% { box-shadow: 0 0 10px #f06292, 0 0 20px #f06292, 0 0 30px #f06292; }
        }
        .animate-glow {
          animation: glow 3s ease-in-out infinite;
        }
        @keyframes message-fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .message-bubble {
          animation: message-fade-in 0.5s ease-out forwards;
        }
        .typing-dot {
            width: 8px;
            height: 8px;
            background-color: #e2b0ff;
            border-radius: 50%;
            animation: bounce 1.4s infinite ease-in-out both;
        }
        @keyframes bounce {
            0%, 80%, 100% { transform: scale(0); }
            40% { transform: scale(1.0); }
        }
        .bubble-reflection::before {
            content: '';
            position: absolute;
            top: 0;
            left: 10%;
            width: 50%;
            height: 60%;
            border-radius: 50%;
            background: linear-gradient(to bottom, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0));
            transform: rotate(45deg) skewX(-20deg);
            filter: blur(5px);
            opacity: 0.7;
        }
      `}</style>
      <FloatingHearts count={15} />

      <header className="flex-shrink-0 p-3 flex items-center justify-between bg-black/10 backdrop-blur-md shadow-lg z-10 border-b border-white/10">
        <button className="p-2 text-pink-300 hover:text-white transition-colors"><ArrowLeftIcon /></button>
        <div className="flex flex-col items-center">
            <div className="relative group">
                <img src={`https://i.pravatar.cc/150?u=${settings.partnerName}`} alt="Partner" className="w-12 h-12 rounded-full border-2 border-pink-300 p-0.5 animate-glow" />
                 <div className="absolute -bottom-14 left-1/2 -translate-x-1/2 w-48 bg-white/20 backdrop-blur-xl p-3 rounded-lg text-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <p className="font-bold">{settings.partnerName}</p>
                    <p className="text-xs text-gray-200 truncate">My love...</p>
                    <button className="mt-2 text-xs px-3 py-1 bg-pink-500 rounded-full">Send Gift 💌</button>
                </div>
            </div>
            <h1 className="font-bold text-lg leading-tight">{settings.partnerName}</h1>
            <p className="text-xs text-pink-200">{isTyping ? 'Typing...' : 'Online 💕'}</p>
        </div>
        <div className="flex items-center space-x-2">
            <button className="p-2 text-pink-300 hover:text-white transition-colors"><HeartIcon/></button>
            <button className="p-2 text-pink-300 hover:text-white transition-colors"><VerticalDotsIcon/></button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
            message.senderId === 'system' ? (
                <div key={message.id} className="text-center text-xs text-purple-200/80 italic my-4">
                    {message.text}
                </div>
            ) : (
                <div key={message.id} className={`flex flex-col message-bubble ${message.senderId === settings.userName ? 'items-end' : 'items-start'}`}>
                    <div className={`relative max-w-xs md:max-w-md p-3 px-4 rounded-3xl shadow-md bubble-reflection overflow-hidden ${
                        message.senderId === settings.userName
                        ? 'bg-gradient-to-br from-rose-400 to-pink-600 text-white rounded-br-lg'
                        : 'bg-gradient-to-br from-purple-400 to-indigo-500 text-white rounded-bl-lg'
                    }`}
                    >
                    <p className="text-base break-words">{message.text}</p>
                    </div>
                    <span className="text-xs text-pink-200/70 mt-1 px-2">{formatTimestamp(message.timestamp)}</span>
                </div>
            )
        ))}
        {isTyping && (
          <div className="flex items-end gap-2 justify-start">
             <div className="max-w-xs p-3 px-4 rounded-3xl bg-gradient-to-br from-purple-400 to-indigo-500 text-white rounded-bl-lg">
                <TypingIndicator />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      <footer className="flex-shrink-0 p-3 bg-black/10 backdrop-blur-md z-10 border-t border-white/10">
        <form onSubmit={handleSendMessage} className="flex items-center gap-3">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Write something from the heart…"
            className="flex-1 py-2.5 px-5 bg-black/20 rounded-full text-white placeholder-gray-300/80 border-2 border-transparent focus:outline-none focus:border-pink-400 focus:bg-black/30 transition-all"
          />
          <button type="button" className="p-2 text-pink-200 hover:text-white transition-colors"><MicrophoneIcon /></button>
          <button type="button" className="p-2 text-pink-200 hover:text-white transition-colors"><HeartIcon /></button>
          <button type="submit" className="p-2 bg-gradient-to-br from-pink-500 to-rose-500 text-white rounded-full hover:opacity-80 transition-opacity disabled:opacity-50">
            <SendIcon />
          </button>
        </form>
      </footer>
    </div>
  );
};

export default ChatRoom;
