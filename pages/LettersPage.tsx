
import React, { useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Letter, Settings } from '../types';
import { generateLetterContent, generateSpeech } from '../services/geminiService';
import { decode, decodeAudioData } from '../utils/audio';
import { PlayIcon } from '../components/icons/Icons';

const LetterView: React.FC<{ letter: Letter; onClose: () => void }> = ({ letter, onClose }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGeneratingSpeech, setIsGeneratingSpeech] = useState(false);
  
  const playVoiceNote = async () => {
    if (isPlaying) return;
    setIsGeneratingSpeech(true);
    const audioData = await generateSpeech(letter.content);
    setIsGeneratingSpeech(false);
    if(audioData) {
      try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const decodedBytes = decode(audioData);
        const audioBuffer = await decodeAudioData(decodedBytes, audioContext, 24000, 1);
        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
        source.onended = () => setIsPlaying(false);
        source.start();
        setIsPlaying(true);
      } catch (error) {
        console.error("Error playing audio: ", error);
        alert("Could not play the voice note.");
      }
    } else {
        alert("Could not generate a voice note for this letter.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-lg z-50 flex items-center justify-center p-4 animate-fade-in">
        <div className="relative bg-[#fdf6e3] text-[#58412c] w-full max-w-2xl h-[80vh] rounded-lg shadow-2xl p-8 overflow-y-auto font-serif">
            <button onClick={onClose} className="absolute top-4 right-4 text-2xl font-bold">&times;</button>
            <h2 className="text-3xl font-script border-b-2 border-[#d3c0a3] pb-2 mb-4">{letter.title}</h2>
            <p className="text-sm text-gray-500 mb-6">{new Date(letter.date).toLocaleDateString()}</p>
            <div className="whitespace-pre-wrap leading-relaxed text-lg" dangerouslySetInnerHTML={{ __html: letter.content.replace(/\n/g, '<br/>') }}></div>
            <div className="mt-8 flex items-center space-x-4">
                <button onClick={playVoiceNote} disabled={isGeneratingSpeech || isPlaying} className="flex items-center px-4 py-2 bg-[#d3c0a3] rounded-lg hover:bg-[#c3b093] transition-colors disabled:opacity-50">
                    <PlayIcon /> {isGeneratingSpeech ? 'Preparing...' : isPlaying ? 'Playing...' : 'Play Voice Note'}
                </button>
            </div>
        </div>
    </div>
  );
};

const NewLetterView: React.FC<{ onSave: (letter: Letter) => void; onClose: () => void }> = ({ onSave, onClose }) => {
    const [prompt, setPrompt] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [settings] = useLocalStorage<Settings>('luvverse-settings', { userName: '', partnerName: '' } as Settings);

    const handleGenerate = async () => {
        if (!prompt) return;
        setIsLoading(true);
        try {
            const content = await generateLetterContent(prompt, settings.partnerName);
            const newLetter: Letter = {
                id: Date.now().toString(),
                title: prompt,
                content,
                date: new Date().toISOString(),
                emotion: 'Romantic'
            };
            onSave(newLetter);
        } catch (error) {
            console.error(error);
            alert("Failed to generate letter.");
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-lg z-50 flex items-center justify-center p-4 animate-fade-in">
             <div className="relative bg-gradient-to-br from-[var(--bg-secondary)] to-[var(--bg-primary)] text-[var(--text-primary)] w-full max-w-lg rounded-lg shadow-2xl p-8">
                <button onClick={onClose} className="absolute top-4 right-4 text-2xl font-bold">&times;</button>
                <h2 className="text-2xl font-bold text-center mb-4">Write a New Letter</h2>
                <p className="text-center text-[var(--text-secondary)] mb-6">What memory or feeling should this letter be about?</p>
                <textarea
                    value={prompt}
                    onChange={e => setPrompt(e.target.value)}
                    placeholder="e.g., 'Our first walk under the stars...'"
                    className="w-full h-24 p-2 bg-black/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-color)]"
                    rows={3}
                />
                <button onClick={handleGenerate} disabled={isLoading} className="mt-4 w-full py-2 bg-[var(--accent-color)] rounded-lg font-semibold hover:opacity-80 transition-opacity disabled:opacity-50">
                    {isLoading ? 'Writing with love...' : 'Generate Letter'}
                </button>
            </div>
        </div>
    );
};

const LettersPage: React.FC = () => {
  const [settings] = useLocalStorage<Settings>('luvverse-settings', { userName: '' } as Settings);
  const [letters, setLetters] = useLocalStorage<Letter[]>(`luvverse-letters-${settings.userName}`, []);
  const [selectedLetter, setSelectedLetter] = useState<Letter | null>(null);
  const [isWriting, setIsWriting] = useState(false);
  
  const handleSaveLetter = (newLetter: Letter) => {
    setLetters([newLetter, ...letters]);
    setIsWriting(false);
    setSelectedLetter(newLetter);
  }

  return (
    <div className="p-4 pt-20 min-h-screen">
      <h1 className="text-4xl font-script text-center mb-8 text-[var(--accent-color)]">Our Love Letters</h1>
      <div className="text-center mb-8">
        <button onClick={() => setIsWriting(true)} className="px-6 py-2 bg-[var(--accent-color)] text-white font-bold rounded-full shadow-lg hover:scale-105 transform transition-transform">
          Write a New Letter
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {letters.map((letter) => (
          <div key={letter.id} onClick={() => setSelectedLetter(letter)} className="cursor-pointer bg-[var(--bg-secondary)]/80 p-6 rounded-lg shadow-lg hover:shadow-[var(--accent-color)]/30 hover:-translate-y-1 transition-all duration-300">
            <h3 className="text-xl font-bold truncate text-[var(--text-primary)]">{letter.title}</h3>
            <p className="text-sm text-[var(--text-secondary)] mb-2">{new Date(letter.date).toDateString()}</p>
            <p className="text-gray-400 italic line-clamp-3">{letter.content}</p>
          </div>
        ))}
      </div>
      {selectedLetter && <LetterView letter={selectedLetter} onClose={() => setSelectedLetter(null)} />}
      {isWriting && <NewLetterView onSave={handleSaveLetter} onClose={() => setIsWriting(false)} />}
    </div>
  );
};

export default LettersPage;
