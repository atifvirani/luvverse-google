import React, { useState, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Settings, ThemeName } from '../types';
import { THEME_NAMES } from '../constants';
import FloatingHearts from '../components/FloatingHearts';
import { doc, setDoc, getDoc, collection, addDoc, serverTimestamp, updateDoc, arrayUnion } from "firebase/firestore";
import { db } from '../services/firebase';


interface LoginPageProps {
  onLogin: () => void;
  roomIdFromUrl: string | null;
}

const generateRoomCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, roomIdFromUrl }) => {
  const [, setSettings] = useLocalStorage<Settings | null>('luvverse-settings', null);
  const [userName, setUserName] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [theme, setTheme] = useState<ThemeName>('Classic Red');
  const [roomCode, setRoomCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (roomIdFromUrl) {
      setIsJoining(true);
      setRoomCode(roomIdFromUrl);
    }
  }, [roomIdFromUrl]);

  const handleCreateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !partnerName.trim()) {
        setError("Please fill in both names.");
        return;
    }
    setLoading(true);
    setError('');

    const newRoomCode = generateRoomCode();
    try {
        await setDoc(doc(db, "chatRooms", newRoomCode), {
            users: [userName.trim()],
            userNames: { [userName.trim()]: partnerName.trim() },
            theme,
            createdAt: serverTimestamp()
        });
        
        const initialSettings: Settings = {
            userName: userName.trim(),
            partnerName: partnerName.trim(),
            roomId: newRoomCode,
            theme,
            aiMood: 'Poetic',
            font: 'sans',
            music: true,
        };
        setSettings(initialSettings);

        const messagesCol = collection(db, "chatRooms", newRoomCode, "messages");
        await addDoc(messagesCol, {
            text: `Welcome to your LuvVerse, ${userName.trim()} and ${partnerName.trim()}! Your story begins now.`,
            senderId: 'system',
            timestamp: serverTimestamp()
        });

        const joinLink = `${window.location.origin}/room/${newRoomCode}`;
        alert(`Your LuvVerse is created! Share this link with your partner: ${joinLink}`);
        onLogin();

    } catch (err) {
        console.error(err);
        setError("Could not create your story. Please try again.");
        setLoading(false);
    }
  };
  
  const handleJoinStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !roomCode.trim()) {
        setError("Please enter your name and the room code.");
        return;
    }
    setLoading(true);
    setError('');

    const formattedRoomCode = roomCode.trim().toUpperCase();
    const roomRef = doc(db, "chatRooms", formattedRoomCode);
    const roomSnap = await getDoc(roomRef);

    if (roomSnap.exists()) {
        const roomData = roomSnap.data();
        const creatorName = roomData.users[0];
        
        // The creator stored who they expected as a partner.
        const intendedPartnerName = roomData.userNames[creatorName];

        // Determine who the partner is for the current user.
        // If the current user is the creator, their partner is the one they named.
        // If the current user is NOT the creator, their partner must be the creator.
        const finalPartnerName = userName.trim() === creatorName ? intendedPartnerName : creatorName;

        // Add the joining user to the room if they aren't there already
        if (!roomData.users.includes(userName.trim())) {
            await updateDoc(roomRef, {
                users: arrayUnion(userName.trim()),
                [`userNames.${userName.trim()}`]: creatorName // The new user's partner is the creator
            });
        }
        
        const currentSettings: Settings = {
            userName: userName.trim(),
            partnerName: finalPartnerName,
            roomId: formattedRoomCode,
            theme: roomData.theme,
            aiMood: 'Poetic',
            font: 'sans',
            music: true,
        };
        setSettings(currentSettings);
        onLogin();
    } else {
        setError("Invalid Room Code. Please check and try again.");
        setLoading(false);
    }
  };


  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-pink-300 via-purple-300 to-indigo-400 p-4">
       <FloatingHearts count={25} />
      <div className="relative w-full max-w-md bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl p-8 text-white border border-white/20">
        <h1 className="text-4xl font-script text-center mb-2">Welcome to LuvVerse</h1>
        <p className="text-center text-gray-200 mb-8">
            {isJoining ? "Join your partner's world." : "Let's begin your love story."}
        </p>
        
        {isJoining ? (
             <form onSubmit={handleJoinStory} className="space-y-6">
                <div>
                    <label htmlFor="joinUserName" className="block text-sm font-medium text-gray-200">Your Name</label>
                    <input id="joinUserName" type="text" value={userName} onChange={(e) => setUserName(e.target.value)}
                        className="mt-1 block w-full bg-white/20 border-transparent rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-pink-400"
                        placeholder="Your name..." required />
                </div>
                 <div>
                    <label htmlFor="roomCode" className="block text-sm font-medium text-gray-200">Room Code</label>
                    <input id="roomCode" type="text" value={roomCode} onChange={(e) => setRoomCode(e.target.value)}
                        className="mt-1 block w-full bg-white/20 border-transparent rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-pink-400"
                        placeholder="Enter code..." required />
                </div>
                {error && <p className="text-red-300 text-sm text-center">{error}</p>}
                <button type="submit" disabled={loading} className="w-full py-3 px-4 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg font-semibold shadow-lg hover:shadow-purple-500/50 transform hover:scale-105 transition-all duration-300 disabled:opacity-50">
                    {loading ? 'Joining...' : 'Join Our World'}
                </button>
                <button type="button" onClick={() => { setIsJoining(false); setRoomCode(''); }} className="w-full text-center text-sm text-gray-300 hover:text-white">
                    Or create a new story
                </button>
             </form>
        ) : (
            <form onSubmit={handleCreateStory} className="space-y-6">
                <div>
                    <label htmlFor="userName" className="block text-sm font-medium text-gray-200">Your Name</label>
                    <input id="userName" type="text" value={userName} onChange={(e) => setUserName(e.target.value)}
                        className="mt-1 block w-full bg-white/20 border-transparent rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-pink-400"
                        placeholder="Your name..." required />
                </div>
                <div>
                    <label htmlFor="partnerName" className="block text-sm font-medium text-gray-200">Partner's Name</label>
                    <input id="partnerName" type="text" value={partnerName} onChange={(e) => setPartnerName(e.target.value)}
                        className="mt-1 block w-full bg-white/20 border-transparent rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-pink-400"
                        placeholder="Your partner's name..." required />
                </div>
                <div>
                    <label htmlFor="theme" className="block text-sm font-medium text-gray-200">Choose Your Theme</label>
                    <select id="theme" value={theme} onChange={(e) => setTheme(e.target.value as ThemeName)} className="mt-1 block w-full bg-white/20 border-transparent rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-pink-400 text-white">
                        {THEME_NAMES.map(name => (<option key={name} value={name} className="bg-gray-800">{name}</option>))}
                    </select>
                </div>
                {error && <p className="text-red-300 text-sm text-center">{error}</p>}
                <button type="submit" disabled={loading} className="w-full py-3 px-4 bg-gradient-to-r from-pink-500 to-rose-500 rounded-lg font-semibold shadow-lg hover:shadow-pink-500/50 transform hover:scale-105 transition-all duration-300 disabled:opacity-50">
                    {loading ? 'Creating...' : 'Create Our World'}
                </button>
                <button type="button" onClick={() => setIsJoining(true)} className="w-full text-center text-sm text-gray-300 hover:text-white">
                    Have a code? Join here
                </button>
            </form>
        )}
      </div>
    </div>
  );
};

export default LoginPage;