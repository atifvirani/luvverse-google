import React, { useState, useMemo, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Letter, Settings } from '../types';
import { BookOpenIcon, HeartIcon, PhotographIcon } from '../components/icons/Icons';
import { db } from '../services/firebase';
import { collection, query, orderBy, getDocs, Timestamp } from "firebase/firestore";

type MemoryItem = {
    type: 'letter' | 'chat' | 'photo';
    date: string;
    title: string;
    content: string;
    id: string;
};

const MemoriesPage: React.FC = () => {
    const [settings] = useLocalStorage<Settings>('luvverse-settings', { userName: '', partnerName: '', roomId: '' } as Settings);
    const [letters] = useLocalStorage<Letter[]>(`luvverse-letters-${settings.userName}`, []);
    const [chatMemories, setChatMemories] = useState<MemoryItem[]>([]);

    useEffect(() => {
        const fetchChatMemories = async () => {
            if (!settings.roomId) return;
            
            try {
                const messagesCol = collection(db, "chatRooms", settings.roomId, "messages");
                const q = query(messagesCol, orderBy("timestamp", "desc"));
                const querySnapshot = await getDocs(q);

                const fetchedMessages: MemoryItem[] = [];
                querySnapshot.forEach((doc) => {
                    const data = doc.data();
                    // Filter for significant messages from the partner
                    if (data.senderId && data.senderId !== 'system' && data.senderId !== settings.userName && data.text.length > 50) {
                         const timestamp = data.timestamp as Timestamp;
                         fetchedMessages.push({
                            type: 'chat',
                            date: timestamp ? timestamp.toDate().toISOString() : new Date().toISOString(),
                            title: 'A sweet moment',
                            content: data.text,
                            id: doc.id
                        });
                    }
                });
                // Limit to the 10 most recent sweet messages
                setChatMemories(fetchedMessages.slice(0, 10));
            } catch (error) {
                console.error("Error fetching chat memories:", error);
            }
        };

        fetchChatMemories();
    }, [settings.roomId, settings.userName]);


    const memories = useMemo<MemoryItem[]>(() => {
        const letterMemories: MemoryItem[] = letters.map(l => ({
            type: 'letter',
            date: l.date,
            title: l.title,
            content: l.content,
            id: l.id
        }));
        
        const photoMemories: MemoryItem[] = [
            { type: 'photo', date: new Date().toISOString(), title: 'Our First Picture', content: 'https://picsum.photos/400/300?random=1', id: 'photo1' },
            { type: 'photo', date: new Date(Date.now() - 86400000 * 5).toISOString(), title: 'Vacation Sunset', content: 'https://picsum.photos/400/300?random=2', id: 'photo2' }
        ];

        return [...letterMemories, ...chatMemories, ...photoMemories].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [letters, chatMemories]);

    const handleCreateLoveStory = () => {
        const storyContent = memories
            .map(mem => {
                return `## ${mem.title} (${new Date(mem.date).toLocaleDateString()})\n\n${mem.type === 'photo' ? `[Image: ${mem.title}]` : mem.content}\n\n---\n\n`;
            })
            .join('');

        const newWindow = window.open();
        newWindow?.document.write(`<pre>${`<h1>Our Love Story</h1>\n${storyContent}`}</pre>`);
        newWindow?.document.close();
        newWindow?.print();
    };

    const MemoryIcon: React.FC<{type: MemoryItem['type']}> = ({type}) => {
        switch(type) {
            case 'letter': return <BookOpenIcon />;
            case 'chat': return <HeartIcon />;
            case 'photo': return <PhotographIcon />;
            default: return null;
        }
    };

    return (
        <div className="p-4 pt-20 min-h-screen">
            <h1 className="text-4xl font-script text-center mb-8 text-[var(--accent-color)]">Our Cherished Memories</h1>
            <div className="text-center mb-8">
                <button onClick={handleCreateLoveStory} className="px-6 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold rounded-full shadow-lg hover:scale-105 transform transition-transform">
                    Create My Love Story
                </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {memories.map((memory) => (
                    <div key={memory.id} className="relative group bg-[var(--bg-secondary)] rounded-lg shadow-lg overflow-hidden aspect-square">
                        {memory.type === 'photo' ? (
                            <img src={memory.content} alt={memory.title} className="w-full h-full object-cover" />
                        ) : (
                            <div className="p-4 flex flex-col justify-between h-full">
                                <div className="text-[var(--accent-color)]"><MemoryIcon type={memory.type} /></div>
                                <div className="text-white">
                                    <h3 className="font-bold text-lg">{memory.title}</h3>
                                    <p className="text-sm text-gray-300 line-clamp-4">{memory.content}</p>
                                </div>
                            </div>
                        )}
                        <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center p-4 text-center text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <h3 className="text-xl font-bold">{memory.title}</h3>
                            <p className="text-sm">{new Date(memory.date).toDateString()}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MemoriesPage;