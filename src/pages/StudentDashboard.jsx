import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Clock, Users, CheckCircle, BarChart3, MessageCircle, Send } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { addMessage } from '../store/slices/chatSlice';
import PollResults from '../components/PollResults';
import KickedOut from '../components/KickedOut'; // Import the KickedOut component
import { useSocket } from '../hooks/useSocket';

const StudentDashboard = () => {
  const { user, isKicked } = useSelector((state) => state.auth); // Get isKicked state
  const { currentPoll, timeRemaining, hasVoted, results } = useSelector((state) => state.poll);
  const { messages } = useSelector((state) => state.chat);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [activeTab, setActiveTab] = useState('chat');
  const [chatMessage, setChatMessage] = useState('');
  const socket = useSocket();
  const dispatch = useDispatch();

  // Mock participants data
  const participants = [
    { name: 'Alice Johnson', id: '1', status: 'online' },
    { name: 'Bob Smith', id: '2', status: 'online' },
    { name: 'Carol Davis', id: '3', status: 'online' },
    { name: user, id: '4', status: 'online' },
    { name: 'David Wilson', id: '5', status: 'away' },
  ];

  const handleSubmitAnswer = () => {
    if (selectedAnswer && socket) {
      socket.emit('submitAnswer', {
        pollId: currentPoll.id,
        answer: selectedAnswer,
        studentName: user,
      });
      setSelectedAnswer('');
    }
  };

  const handleSendMessage = () => {
    if (!chatMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: chatMessage,
      sender: user || 'User',
      isAI: false,
      timestamp: new Date().toISOString(),
    };

    dispatch(addMessage(userMessage));
    setChatMessage('');
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Render KickedOut component if the user is kicked
  if (isKicked) {
    return <KickedOut />;
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      {currentPoll ? (
        <div className="flex h-screen">
          {/* Main Poll Section */}
          <div className="flex-1 p-8">
            <div className="max-w-2xl">
              {/* Question Header */}
              <div className="mb-8">
                <h1 className="text-4xl font-bold text-neutral-800 mb-2">Question</h1>
                {timeRemaining > 0 && (
                  <div className="flex items-center gap-2 text-primary-500 text-lg">
                    <Clock size={20} />
                    <span className="font-semibold">{formatTime(timeRemaining)}</span>
                  </div>
                )}
              </div>

              {/* Poll Question Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-sm border border-gray-200"
              >
                {/* Question Header */}
                <div className="bg-neutral-800 text-white px-8 py-6 rounded-t-2xl">
                  <h2 className="text-xl font-medium">{currentPoll.question}</h2>
                </div>

                {/* Options */}
                <div className="p-8 space-y-4">
                  {!hasVoted ? (
                    <>
                      {currentPoll.options.map((option, index) => (
                        <motion.button
                          key={index}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setSelectedAnswer(option)}
                          className={`w-full p-6 rounded-xl border-2 cursor-pointer transition-all duration-300 flex items-center gap-4 ${
                            selectedAnswer === option
                              ? 'border-primary-500 bg-gradient-primary text-white'
                              : 'border-gray-200 bg-gray-50 hover:border-primary-300 text-neutral-800'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                            selectedAnswer === option 
                              ? 'bg-white text-primary-500' 
                              : 'bg-gradient-primary text-white'
                          }`}>
                            {index + 1}
                          </div>
                          <span className="font-medium text-lg">{option}</span>
                        </motion.button>
                      ))}

                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleSubmitAnswer}
                        disabled={!selectedAnswer}
                        className="w-full bg-gradient-primary text-white py-4 rounded-xl font-medium hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed mt-8 text-lg"
                      >
                        Submit Answer
                      </motion.button>
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-neutral-800 mb-2">
                        Answer Submitted!
                      </h3>
                      <p className="text-neutral-600">
                        Waiting for other students to submit their answers...
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Results Section */}
              {(hasVoted || timeRemaining === 0) && Object.keys(results).length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-8 bg-white rounded-2xl p-8 shadow-sm border border-gray-200"
                >
                  <div className="flex items-center gap-2 mb-6">
                    <BarChart3 className="text-primary-500" size={24} />
                    <h3 className="text-xl font-bold text-neutral-800">Live Results</h3>
                  </div>
                  <PollResults results={results} />
                </motion.div>
              )}

              {/* Add Question Button (for teacher) */}
              <div className="flex justify-center mt-8">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-gradient-primary text-white px-8 py-4 rounded-full font-medium hover:shadow-lg transition-all duration-300 flex items-center gap-2"
                >
                  + Ask a new question
                </motion.button>
              </div>
            </div>
          </div>

          {/* Right Sidebar - Chat & Participants */}
          <div className="w-96 bg-white border-l border-gray-200 flex flex-col">
            {/* Tab Headers */}
            <div className="flex border-b border-gray-200">
              <button
                onClick={() => setActiveTab('chat')}
                className={`flex-1 px-6 py-4 font-medium transition-colors relative ${
                  activeTab === 'chat'
                    ? 'text-primary-500 border-b-2 border-primary-500'
                    : 'text-neutral-600 hover:text-neutral-800'
                }`}
              >
                Chat
              </button>
              <button
                onClick={() => setActiveTab('participants')}
                className={`flex-1 px-6 py-4 font-medium transition-colors relative ${
                  activeTab === 'participants'
                    ? 'text-primary-500 border-b-2 border-primary-500'
                    : 'text-neutral-600 hover:text-neutral-800'
                }`}
              >
                Participants
              </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 flex flex-col">
              {activeTab === 'chat' ? (
                <>
                  {/* Chat Messages */}
                  <div className="flex-1 p-4 overflow-y-auto space-y-4">
                    <div className="flex justify-start">
                      <div className="max-w-[80%]">
                        <div className="text-xs text-primary-500 font-medium mb-1">User 1</div>
                        <div className="bg-neutral-800 text-white px-4 py-3 rounded-2xl rounded-tl-sm">
                          Hey There, how can I help?
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <div className="max-w-[80%]">
                        <div className="text-xs text-primary-500 font-medium mb-1 text-right">User 2</div>
                        <div className="bg-gradient-primary text-white px-4 py-3 rounded-2xl rounded-tr-sm">
                          Nothing bro..just chill!
                        </div>
                      </div>
                    </div>

                    {messages.map((message) => (
                      <div key={message.id} className={`flex ${message.sender === user ? 'justify-end' : 'justify-start'}`}>
                        <div className="max-w-[80%]">
                          <div className={`text-xs text-primary-500 font-medium mb-1 ${message.sender === user ? 'text-right' : ''}`}>
                            {message.sender}
                          </div>
                          <div className={`px-4 py-3 rounded-2xl ${
                            message.sender === user 
                              ? 'bg-gradient-primary text-white rounded-tr-sm' 
                              : 'bg-neutral-800 text-white rounded-tl-sm'
                          }`}>
                            {message.text}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Chat Input */}
                  <div className="p-4 border-t border-gray-200">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Type a message..."
                        className="flex-1 p-3 border border-gray-200 rounded-xl focus:border-primary-500 focus:outline-none"
                      />
                      <button
                        onClick={handleSendMessage}
                        disabled={!chatMessage.trim()}
                        className="bg-gradient-primary text-white p-3 rounded-xl hover:shadow-md transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Send size={16} />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                /* Participants Tab */
                <div className="p-4 space-y-3">
                  <div className="text-sm text-neutral-600 mb-4">
                    {participants.length} participants online
                  </div>
                  {participants.map((participant) => (
                    <div key={participant.id} className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className={`w-3 h-3 rounded-full ${
                        participant.status === 'online' ? 'bg-green-500' : 'bg-yellow-500'
                      }`} />
                      <span className="text-neutral-800 font-medium">{participant.name}</span>
                      {participant.name === user && (
                        <span className="text-xs text-primary-500 bg-primary-50 px-2 py-1 rounded-full">You</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Waiting for Poll */
        <div className="flex items-center justify-center min-h-screen p-8">
          <div className="text-center">
            <div className="w-24 h-24 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-6">
              <BarChart3 className="text-white" size={32} />
            </div>
            <h2 className="text-3xl font-bold text-neutral-800 mb-4">
              Waiting for Poll
            </h2>
            <p className="text-neutral-600 text-lg">
              Your teacher hasn't started a poll yet. Stay tuned!
            </p>
          </div>
        </div>
      )}

      {/* Chat Toggle Button - Bottom Right */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="fixed bottom-6 right-6 bg-gradient-primary text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 z-40"
      >
        <MessageCircle size={24} />
      </motion.button>
    </div>
  );
};

export default StudentDashboard;
