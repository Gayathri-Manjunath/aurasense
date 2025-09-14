import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Volume2, Loader, AlertCircle } from 'lucide-react';

interface VoiceAnalyzerProps {
  onEmotionDetected: (emotion: string, confidence: number, audioData: string) => void;
}

interface AudioAnalysis {
  emotion: string;
  confidence: number;
  pitch: number;
  volume: number;
  timestamp: Date;
}

const VoiceAnalyzer: React.FC<VoiceAnalyzerProps> = ({ onEmotionDetected }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentAnalysis, setCurrentAnalysis] = useState<AudioAnalysis | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number>();

  const startRecording = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        }
      });

      streamRef.current = stream;

      // Set up audio context for real-time analysis
      audioContextRef.current = new AudioContext();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      analyzerRef.current = audioContextRef.current.createAnalyser();
      analyzerRef.current.fftSize = 256;
      source.connect(analyzerRef.current);

      // Set up media recorder
      mediaRecorderRef.current = new MediaRecorder(stream);
      const audioChunks: Blob[] = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
        const audioUrl = URL.createObjectURL(audioBlob);
        await analyzeAudio(audioBlob, audioUrl);
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      
      // Start real-time audio level monitoring
      monitorAudioLevel();

    } catch (err) {
      console.error('Error starting recording:', err);
      setError('Unable to access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsAnalyzing(true);
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
    }

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    setAudioLevel(0);
  };

  const monitorAudioLevel = () => {
    if (!analyzerRef.current) return;

    const bufferLength = analyzerRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const updateLevel = () => {
      if (!analyzerRef.current || !isRecording) return;

      analyzerRef.current.getByteFrequencyData(dataArray);
      
      // Calculate average volume
      const average = dataArray.reduce((sum, value) => sum + value, 0) / bufferLength;
      setAudioLevel(average / 255);

      animationRef.current = requestAnimationFrame(updateLevel);
    };

    updateLevel();
  };

  const analyzeAudio = async (audioBlob: Blob, audioUrl: string) => {
    try {
      // Simulate audio emotion analysis
      // In a real implementation, you would send the audio to an AI service
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Mock analysis based on audio characteristics
      const emotions = ['joy', 'sadness', 'anger', 'fear', 'surprise', 'neutral'];
      const detectedEmotion = emotions[Math.floor(Math.random() * emotions.length)];
      const confidence = Math.random() * 0.4 + 0.6; // 60-100% confidence

      // Simulate pitch and volume analysis
      const pitch = Math.random() * 200 + 100; // 100-300 Hz
      const volume = audioLevel * 100;

      const analysis: AudioAnalysis = {
        emotion: detectedEmotion,
        confidence,
        pitch,
        volume,
        timestamp: new Date()
      };

      setCurrentAnalysis(analysis);
      onEmotionDetected(detectedEmotion, confidence, audioUrl);
      
    } catch (err) {
      console.error('Error analyzing audio:', err);
      setError('Failed to analyze audio. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getEmotionColor = (emotion: string) => {
    const colors: { [key: string]: string } = {
      joy: '#FFD700',
      sadness: '#4682B4',
      anger: '#FF4500',
      fear: '#9370DB',
      surprise: '#00BFFF',
      neutral: '#9CA3AF',
    };
    return colors[emotion] || '#9CA3AF';
  };

  const getEmotionEmoji = (emotion: string) => {
    const emojis: { [key: string]: string } = {
      joy: '😊',
      sadness: '😢',
      anger: '😠',
      fear: '😰',
      surprise: '😲',
      neutral: '😐',
    };
    return emojis[emotion] || '😐';
  };

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Volume2 className="h-6 w-6 text-white" />
          <h2 className="text-xl font-bold text-white">Voice Emotion Analysis</h2>
        </div>
        <button
          onClick={isRecording ? stopRecording : startRecording}
          disabled={isAnalyzing}
          className={`px-4 py-2 rounded-xl font-semibold transition-all duration-300 flex items-center space-x-2 ${
            isRecording
              ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
              : isAnalyzing
              ? 'bg-gray-500 cursor-not-allowed text-white/70'
              : 'bg-green-500 hover:bg-green-600 text-white'
          }`}
        >
          {isAnalyzing ? (
            <>
              <Loader className="h-4 w-4 animate-spin" />
              <span>Analyzing...</span>
            </>
          ) : isRecording ? (
            <>
              <MicOff className="h-4 w-4" />
              <span>Stop Recording</span>
            </>
          ) : (
            <>
              <Mic className="h-4 w-4" />
              <span>Start Recording</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-500/20 border border-red-500/30 rounded-xl flex items-center space-x-3">
          <AlertCircle className="h-5 w-5 text-red-400" />
          <span className="text-red-200">{error}</span>
        </div>
      )}

      <div className="space-y-6">
        {/* Recording Visualizer */}
        <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
          <div className="text-center space-y-4">
            <div className="relative">
              <div 
                className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center transition-all duration-300 ${
                  isRecording ? 'animate-pulse' : ''
                }`}
                style={{
                  backgroundColor: isRecording ? '#EF444460' : '#9CA3AF40',
                  boxShadow: isRecording ? `0 0 30px #EF444480` : 'none',
                  transform: `scale(${1 + audioLevel * 0.3})`
                }}
              >
                <Mic className={`h-12 w-12 ${isRecording ? 'text-red-300' : 'text-white/50'}`} />
              </div>
              
              {/* Audio level rings */}
              {isRecording && (
                <>
                  <div 
                    className="absolute inset-0 rounded-full border-2 border-red-400/30 animate-ping"
                    style={{ transform: `scale(${1.2 + audioLevel * 0.5})` }}
                  />
                  <div 
                    className="absolute inset-0 rounded-full border-2 border-red-400/20 animate-ping"
                    style={{ 
                      transform: `scale(${1.4 + audioLevel * 0.7})`,
                      animationDelay: '0.5s'
                    }}
                  />
                </>
              )}
            </div>
            
            <div className="space-y-2">
              <p className="text-white/70">
                {isRecording ? 'Recording... Speak naturally' : 
                 isAnalyzing ? 'Analyzing your voice...' : 
                 'Click to start voice recording'}
              </p>
              
              {isRecording && (
                <div className="flex items-center justify-center space-x-2">
                  <span className="text-white/50 text-sm">Audio Level:</span>
                  <div className="w-32 h-2 bg-white/20 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-green-400 to-red-500 rounded-full transition-all duration-100"
                      style={{ width: `${audioLevel * 100}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Analysis Results */}
        {currentAnalysis && (
          <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
            <h3 className="text-white font-semibold mb-4">Latest Analysis</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div 
                  className="text-4xl mb-2"
                  style={{ 
                    filter: `drop-shadow(0 0 15px ${getEmotionColor(currentAnalysis.emotion)}80)`,
                    textShadow: `0 0 20px ${getEmotionColor(currentAnalysis.emotion)}60`
                  }}
                >
                  {getEmotionEmoji(currentAnalysis.emotion)}
                </div>
                <p className="text-white/90 font-medium capitalize">{currentAnalysis.emotion}</p>
                <p className="text-white/60 text-sm">{Math.round(currentAnalysis.confidence * 100)}% confidence</p>
              </div>
              
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm text-white/70 mb-1">
                    <span>Pitch</span>
                    <span>{Math.round(currentAnalysis.pitch)} Hz</span>
                  </div>
                  <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-400 rounded-full transition-all duration-500"
                      style={{ width: `${(currentAnalysis.pitch / 300) * 100}%` }}
                    />
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm text-white/70 mb-1">
                    <span>Volume</span>
                    <span>{Math.round(currentAnalysis.volume)}%</span>
                  </div>
                  <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-green-400 rounded-full transition-all duration-500"
                      style={{ width: `${currentAnalysis.volume}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="text-center">
          <p className="text-white/60 text-sm">
            Record your voice to analyze emotional tone, stress levels, and excitement
          </p>
        </div>
      </div>
    </div>
  );
};

export default VoiceAnalyzer;