import React, { useState, useEffect, useRef } from 'react';
import { Heart, MessageCircle, TrendingUp, Users, Zap, Eye, Brain, Sparkles, Mic } from 'lucide-react';
import EmotionChart from './components/EmotionChart';
import MessageInput from './components/MessageInput';
import LiveFeed from './components/LiveFeed';
import EmotionHeatmap from './components/EmotionHeatmap';
import ParticleSystem from './components/ParticleSystem';
import EmotionStats from './components/EmotionStats';
import CameraEmotionDetector from './components/CameraEmotionDetector';
import OverallGroupEmotion from './components/OverallGroupEmotion';
import PredictiveTracking from './components/PredictiveTracking';
import NegativeEmotionAlert from './components/NegativeEmotionAlert';
import IndividualVsGroupComparison from './components/IndividualVsGroupComparison';
import DownloadableReport from './components/DownloadableReport';
import DemoShowcase from './components/DemoShowcase';
import VoiceAnalyzer from './components/VoiceAnalyzer';

interface Message {
  id: string;
  text: string;
  emotion: string;
  intensity: number;
  timestamp: Date;
  user: string;
}

interface EmotionData {
  emotion: string;
  value: number;
  color: string;
}

const emotionThemes = {
  joy: 'from-yellow-400 via-orange-500 to-red-500',
  sadness: 'from-blue-600 via-indigo-700 to-purple-800',
  anger: 'from-red-600 via-red-700 to-red-900',
  fear: 'from-purple-900 via-gray-800 to-black',
  surprise: 'from-cyan-400 via-blue-500 to-indigo-600',
  love: 'from-pink-400 via-rose-500 to-red-500',
  neutral: 'from-gray-600 via-gray-700 to-gray-800',
};

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentTheme, setCurrentTheme] = useState('joy');
  const [emotionData, setEmotionData] = useState<EmotionData[]>([
    { emotion: 'Joy', value: 35, color: '#FFD700' },
    { emotion: 'Love', value: 25, color: '#FF69B4' },
    { emotion: 'Surprise', value: 20, color: '#00BFFF' },
    { emotion: 'Neutral', value: 15, color: '#9CA3AF' },
    { emotion: 'Sadness', value: 3, color: '#4F46E5' },
    { emotion: 'Anger', value: 2, color: '#EF4444' },
  ]);

  const analyzeEmotion = (text: string) => {
    const emotions = ['joy', 'sadness', 'anger', 'fear', 'surprise', 'love', 'neutral'];
    const positiveWords = ['happy', 'love', 'great', 'awesome', 'wonderful', 'amazing', 'fantastic', 'excellent', 'perfect', 'brilliant'];
    const negativeWords = ['sad', 'angry', 'hate', 'terrible', 'awful', 'horrible', 'disgusting', 'worst', 'bad'];
    const loveWords = ['love', 'adore', 'cherish', 'heart', 'romance', 'passion', 'affection'];
    const surpriseWords = ['wow', 'amazing', 'incredible', 'unbelievable', 'shocking', 'stunning'];
    
    const lowerText = text.toLowerCase();
    
    if (loveWords.some(word => lowerText.includes(word))) return 'love';
    if (surpriseWords.some(word => lowerText.includes(word))) return 'surprise';
    if (positiveWords.some(word => lowerText.includes(word))) return 'joy';
    if (negativeWords.some(word => lowerText.includes(word))) return 'sadness';
    
    return emotions[Math.floor(Math.random() * emotions.length)];
  };

  const handleNewMessage = (text: string) => {
    const emotion = analyzeEmotion(text);
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      emotion,
      intensity: Math.random() * 0.8 + 0.2,
      timestamp: new Date(),
      user: `User${Math.floor(Math.random() * 100)}`,
    };

    setMessages(prev => [newMessage, ...prev.slice(0, 49)]);
    updateEmotionData(emotion);
    setCurrentTheme(emotion);
  };

  const handleCameraEmotion = (emotion: string, confidence: number) => {
    // Convert face-api.js emotion names to our emotion system
    const emotionMap: { [key: string]: string } = {
      happy: 'joy',
      sad: 'sadness',
      angry: 'anger',
      fearful: 'fear',
      disgusted: 'anger',
      surprised: 'surprise',
      neutral: 'neutral'
    };

    const mappedEmotion = emotionMap[emotion] || 'neutral';
    
    // Create a message from camera detection
    const cameraMessage: Message = {
      id: `camera-${Date.now()}`,
      text: `Camera detected: ${emotion} (${Math.round(confidence * 100)}% confidence)`,
      emotion: mappedEmotion,
      intensity: confidence,
      timestamp: new Date(),
      user: 'Camera AI',
    };

    setMessages(prev => [cameraMessage, ...prev.slice(0, 49)]);
    updateEmotionData(mappedEmotion);
    setCurrentTheme(mappedEmotion);
  };

  const updateEmotionData = (newEmotion: string) => {
    setEmotionData(prev => {
      const updated = [...prev];
      const emotionMap: { [key: string]: string } = {
        joy: 'Joy',
        love: 'Love',
        surprise: 'Surprise',
        sadness: 'Sadness',
        anger: 'Anger',
        fear: 'Sadness',
        neutral: 'Neutral'
      };
      
      const emotionName = emotionMap[newEmotion] || 'Neutral';
      const index = updated.findIndex(item => item.emotion === emotionName);
      
      if (index !== -1) {
        updated[index].value = Math.min(100, updated[index].value + 2);
      }
      
      // Normalize values
      const total = updated.reduce((sum, item) => sum + item.value, 0);
      updated.forEach(item => {
        item.value = (item.value / total) * 100;
      });
      
      return updated;
    });
  };

  // Auto-generate sample messages
  useEffect(() => {
    const interval = setInterval(() => {
      const sampleMessages = [
        "This is absolutely amazing! Love the new features!",
        "Feeling a bit overwhelmed today, but pushing through",
        "Wow, this dashboard is incredible!",
        "Having such a wonderful day with friends",
        "The sunset looks breathtaking tonight",
        "Excited about the upcoming presentation!",
        "Coffee and good vibes this morning",
        "Grateful for all the support from everyone"
      ];
      
      const randomMessage = sampleMessages[Math.floor(Math.random() * sampleMessages.length)];
      if (messages.length < 20) {
        handleNewMessage(randomMessage);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [messages.length]);

  return (
    <div className={`min-h-screen bg-gradient-to-br ${emotionThemes[currentTheme as keyof typeof emotionThemes]} transition-all duration-1000`}>
      <ParticleSystem emotion={currentTheme} />
      
      {/* Header */}
      <header className="relative z-10 bg-white/10 backdrop-blur-md border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl">
                <Brain className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">AuraSense</h1>
                <p className="text-white/70 text-sm">Emotion-Aware AI Dashboard</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-6 text-white/90">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span className="font-semibold">{messages.length}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Zap className="h-5 w-5" />
                <span className="font-semibold">Live</span>
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 py-8">
        <div className="space-y-8">
          
          {/* Top Row - Overall Group Emotion & Predictive Tracking */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <OverallGroupEmotion messages={messages} />
            <PredictiveTracking messages={messages} />
          </div>
          
          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
            {/* Left Column - Charts and Analytics */}
            <div className="lg:col-span-2 space-y-8">
            
              {/* Emotion Trend Chart */}
              <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <TrendingUp className="h-6 w-6 text-white" />
                    <h2 className="text-xl font-bold text-white">Emotion Trends</h2>
                  </div>
                  <div className="text-white/70 text-sm">Real-time Analysis</div>
                </div>
                <EmotionChart data={emotionData} />
              </div>

              {/* Emotion Heatmap */}
              <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl">
                <div className="flex items-center space-x-3 mb-6">
                  <Eye className="h-6 w-6 text-white" />
                  <h2 className="text-xl font-bold text-white">Group Emotion Heatmap</h2>
                </div>
                <EmotionHeatmap emotions={emotionData} />
              </div>

              {/* Stats Grid */}
              <EmotionStats messages={messages} emotionData={emotionData} />
            </div>

            {/* Right Column - Live Feed and Input */}
            <div className="space-y-8">
            
              {/* Camera Emotion Detection */}
              <CameraEmotionDetector onEmotionDetected={handleCameraEmotion} />
            
              {/* Voice Analyzer */}
              <VoiceAnalyzer onEmotionDetected={(emotion, confidence, audioUrl) => {
                const voiceMessage: Message = {
                  id: `voice-${Date.now()}`,
                  text: `Voice analysis: ${emotion} detected (${Math.round(confidence * 100)}% confidence)`,
                  emotion: emotion,
                  intensity: confidence,
                  timestamp: new Date(),
                  user: 'Voice AI',
                };
                setMessages(prev => [voiceMessage, ...prev.slice(0, 49)]);
                updateEmotionData(emotion);
                setCurrentTheme(emotion);
              }} />
              
              {/* Message Input */}
              <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl">
                <div className="flex items-center space-x-3 mb-6">
                  <MessageCircle className="h-6 w-6 text-white" />
                  <h2 className="text-xl font-bold text-white">Share Your Mood</h2>
                </div>
                <MessageInput onSubmit={handleNewMessage} />
              </div>

              {/* Live Feed */}
              <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <Sparkles className="h-6 w-6 text-white" />
                    <h2 className="text-xl font-bold text-white">Live Sentiment Feed</h2>
                  </div>
                  <div className="flex items-center space-x-2 text-white/70">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-sm">Active</span>
                  </div>
                </div>
                <LiveFeed messages={messages} />
              </div>
            </div>
          </div>
          
          {/* Bottom Row - Additional Features */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <IndividualVsGroupComparison messages={messages} />
            <DownloadableReport messages={messages} emotionData={emotionData} />
            <DemoShowcase />
          </div>
        </div>
      </main>

      {/* Floating Action Button */}
      <button className="fixed bottom-8 right-8 p-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full shadow-2xl hover:shadow-purple-500/50 transition-all duration-300 transform hover:scale-110 z-20">
        <Heart className="h-6 w-6 text-white" />
      </button>
      
      {/* Negative Emotion Alert Modal */}
      <NegativeEmotionAlert messages={messages} onSendMessage={handleNewMessage} />
    </div>
  );
}

export default App;