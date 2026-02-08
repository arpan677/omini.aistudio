
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { encode, decode, decodeAudioData } from '../services/geminiService';

const LiveVoice: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [transcription, setTranscription] = useState<string[]>([]);
  const [isConnecting, setIsConnecting] = useState(false);
  
  const audioContextRef = useRef<{
    input: AudioContext;
    output: AudioContext;
    nextStartTime: number;
    sources: Set<AudioBufferSourceNode>;
  } | null>(null);
  
  const sessionRef = useRef<any>(null);

  const stopSession = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close?.();
      sessionRef.current = null;
    }
    setIsActive(false);
    if (audioContextRef.current) {
      audioContextRef.current.input.close();
      audioContextRef.current.output.close();
      audioContextRef.current.sources.forEach(s => s.stop());
      audioContextRef.current = null;
    }
  }, []);

  const startSession = async () => {
    setIsConnecting(true);
    try {
      // Fix: Use process.env.API_KEY directly as per guidelines
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      audioContextRef.current = {
        input: inputCtx,
        output: outputCtx,
        nextStartTime: 0,
        sources: new Set()
      };

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
          },
          systemInstruction: "You are a helpful study tutor. Speak clearly and concisely. Help students with their oral exams and language learning.",
          inputAudioTranscription: {},
          outputAudioTranscription: {}
        },
        callbacks: {
          onopen: () => {
            setIsActive(true);
            setIsConnecting(false);
            
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            // Handle Transcriptions
            if (message.serverContent?.inputTranscription) {
              const text = message.serverContent.inputTranscription.text;
              setTranscription(prev => [...prev.slice(-4), `Student: ${text}`]);
            }
            if (message.serverContent?.outputTranscription) {
              const text = message.serverContent.outputTranscription.text;
              setTranscription(prev => [...prev.slice(-4), `Tutor: ${text}`]);
            }

            // Handle Audio
            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData && audioContextRef.current) {
              const { output, nextStartTime, sources } = audioContextRef.current;
              const startTime = Math.max(nextStartTime, output.currentTime);
              
              const buffer = await decodeAudioData(decode(audioData), output, 24000, 1);
              const source = output.createBufferSource();
              source.buffer = buffer;
              source.connect(output.destination);
              source.addEventListener('ended', () => sources.delete(source));
              source.start(startTime);
              
              audioContextRef.current.nextStartTime = startTime + buffer.duration;
              sources.add(source);
            }

            if (message.serverContent?.interrupted) {
              audioContextRef.current?.sources.forEach(s => s.stop());
              if (audioContextRef.current) audioContextRef.current.nextStartTime = 0;
            }
          },
          onclose: () => setIsActive(false),
          onerror: (e) => {
            console.error("Live API Error:", e);
            setIsActive(false);
          }
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (error) {
      console.error(error);
      setIsConnecting(false);
    }
  };

  useEffect(() => {
    return () => stopSession();
  }, [stopSession]);

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] space-y-12">
      <div className="relative">
        <div className={`w-48 h-48 rounded-full flex items-center justify-center transition-all duration-500 border-4 ${
          isActive ? 'bg-indigo-600 border-indigo-200 scale-110 shadow-2xl shadow-indigo-300' : 'bg-white border-slate-200 shadow-lg'
        }`}>
          <div className="text-6xl">{isActive ? '🎙️' : '💤'}</div>
          
          {isActive && (
            <>
              <div className="absolute inset-0 rounded-full border-2 border-indigo-400 animate-ping opacity-25"></div>
              <div className="absolute inset-[-10px] rounded-full border-2 border-indigo-300 animate-ping opacity-10 [animation-delay:0.5s]"></div>
            </>
          )}
        </div>
      </div>

      <div className="text-center space-y-4 max-w-sm">
        <h3 className="text-2xl font-outfit font-bold text-slate-800">
          {isActive ? 'Tutor is Listening...' : 'Tutor is Offline'}
        </h3>
        <p className="text-slate-500 text-sm">
          Speak naturally to practice oral examinations or discuss complex topics aloud.
        </p>
        
        <div className="flex justify-center gap-4">
          {!isActive ? (
            <button
              onClick={startSession}
              disabled={isConnecting}
              className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg transition-all transform active:scale-95 disabled:opacity-50"
            >
              {isConnecting ? 'Initializing...' : 'Start Session'}
            </button>
          ) : (
            <button
              onClick={stopSession}
              className="px-8 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-2xl shadow-lg transition-all transform active:scale-95"
            >
              End Session
            </button>
          )}
        </div>
      </div>

      <div className="w-full max-w-lg bg-slate-100 rounded-3xl p-6 min-h-[160px] border border-slate-200">
        <h4 className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-widest">Live Transcript</h4>
        <div className="space-y-3">
          {transcription.length === 0 && (
            <p className="text-slate-400 italic text-sm">Waiting for speech...</p>
          )}
          {transcription.map((line, i) => (
            <div key={i} className={`text-sm ${line.startsWith('Student:') ? 'text-indigo-600' : 'text-slate-700'} font-medium`}>
              {line}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LiveVoice;
