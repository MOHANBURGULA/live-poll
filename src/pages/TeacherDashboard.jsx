import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Plus, Users, Clock, BarChart3, Settings, Trash2, ChevronDown } from 'lucide-react';
import CreatePollModal from '../components/CreatePollModal';
import PollResults from '../components/PollResults';
import PastPollsModal from '../components/PastPollsModal';
import { useSocket } from '../hooks/useSocket';

const TeacherDashboard = () => {
  const { currentPoll, connectedUsers, results, polls } = useSelector((state) => state.poll);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPastPolls, setShowPastPolls] = useState(false);
  const [timeLimit, setTimeLimit] = useState(60);
  const [showTimeDropdown, setShowTimeDropdown] = useState(false);
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const socket = useSocket();

  const timeOptions = [10, 30, 60, 90, 120, 180, 300];

  const handleEndPoll = () => {
    if (socket && currentPoll) {
      socket.emit('endPoll', currentPoll.id);
    }
  };

  const handleRemoveStudent = (studentName) => {
    if (socket) {
      socket.emit('removeStudent', studentName);
    }
  };

  const addOption = () => {
    if (options.length < 6) {
      setOptions([...options, '']);
    }
  };

  const updateOption = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleCreatePoll = () => {
    if (question.trim() && options.every(opt => opt.trim()) && socket) {
      const poll = {
        id: Date.now().toString(),
        question: question.trim(),
        options: options.map(opt => opt.trim()),
        timeLimit: timeLimit,
        createdAt: new Date().toISOString(),
      };

      socket.emit('createPoll', poll);
      
      // Reset form
      setQuestion('');
      setOptions(['', '']);
    }
  };

  const canCreateNewPoll = !currentPoll || (currentPoll && Object.keys(results).length > 0);

  return (
    <div className="min-h-screen bg-neutral-100">
      {!currentPoll ? (
        /* Create Poll Interface - Exact Figma Layout */
        <div className="bg-neutral-100 min-h-screen p-8">
          {/* Top Row: Badge and Time Selector */}
          <div className="flex justify-between items-start mb-12">
            <div className="bg-gradient-primary px-6 py-2 rounded-full">
              <span className="text-white font-medium flex items-center gap-2">
                ⭐ Intervue Poll
              </span>
            </div>
            
            <div className="relative">
              <button
                onClick={() => setShowTimeDropdown(!showTimeDropdown)}
                className="flex items-center gap-3 px-6 py-3 bg-white rounded-2xl border border-gray-200 hover:border-primary-300 transition-colors shadow-sm"
              >
                <span className="text-neutral-700 font-medium text-lg">{timeLimit} seconds</span>
                <ChevronDown size={20} className="text-neutral-600" />
              </button>
              
              {showTimeDropdown && (
                <div className="absolute top-full right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-lg z-10 min-w-[160px]">
                  {timeOptions.map((time) => (
                    <button
                      key={time}
                      onClick={() => {
                        setTimeLimit(time);
                        setShowTimeDropdown(false);
                      }}
                      className="w-full px-6 py-3 text-left hover:bg-gray-50 transition-colors text-neutral-700 font-medium first:rounded-t-xl last:rounded-b-xl"
                    >
                      {time} seconds
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Main Title */}
          <div className="mb-16">
            <h1 className="text-6xl font-bold text-neutral-800 mb-6 leading-tight">
              Let's Get Started
            </h1>
            <p className="text-neutral-600 text-xl max-w-4xl leading-relaxed">
              you'll have the ability to create and manage polls, ask questions, and monitor 
              your students' responses in real-time.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-20">
            {/* Left Column */}
            <div className="space-y-12">
              {/* Question Input Section */}
              <div>
                <label className="block text-2xl font-bold text-neutral-800 mb-6">
                  Enter your question
                </label>

                <div className="relative">
                  <textarea
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Rahul Bajaj"
                    className="w-full h-48 p-8 bg-white rounded-3xl border border-gray-200 focus:border-primary-500 focus:outline-none resize-none text-neutral-800 placeholder-neutral-400 text-xl leading-relaxed shadow-sm"
                    maxLength={100}
                  />
                  <div className="absolute bottom-6 right-6 text-lg text-neutral-400 font-medium">
                    {question.length}/100
                  </div>
                </div>
              </div>

              {/* Edit Options Section */}
              <div>
                <h3 className="text-2xl font-bold text-neutral-800 mb-8">Edit Options</h3>
                <div className="space-y-6">
                  {options.map((option, index) => (
                    <div key={index} className="flex items-center gap-6">
                      <div className="w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-bold text-xl">{index + 1}</span>
                      </div>
                      <input
                        type="text"
                        value={option}
                        onChange={(e) => updateOption(index, e.target.value)}
                        placeholder="Rahul Bajaj"
                        className="flex-1 p-6 bg-white rounded-2xl border border-gray-200 focus:border-primary-500 focus:outline-none text-neutral-800 placeholder-neutral-400 text-xl shadow-sm"
                      />
                    </div>
                  ))}
                </div>

                {options.length < 6 && (
                  <button
                    onClick={addOption}
                    className="mt-8 px-8 py-4 border-2 border-primary-500 text-primary-500 rounded-full hover:bg-primary-50 transition-colors font-semibold text-lg"
                  >
                    + Add More option
                  </button>
                )}
              </div>
            </div>

            {/* Right Column - Preview */}
            <div className="space-y-8">
              <h3 className="text-2xl font-bold text-neutral-800">Is it Correct?</h3>
              
              {/* Preview of the poll */}
              <div className="space-y-8">
                {options.filter(opt => opt.trim()).map((option, index) => (
                  <div key={index} className="flex items-center gap-6">
                    <div className="relative">
                      <input
                        type="radio"
                        name="preview"
                        className="w-6 h-6 text-primary-500 border-2 border-gray-300 focus:ring-primary-500"
                        defaultChecked={index === 0}
                      />
                    </div>
                    <span className="text-neutral-700 text-xl font-medium">{option || `Option ${index + 1}`}</span>
                  </div>
                ))}
                
                {options.filter(opt => opt.trim()).length < 2 && (
                  <div className="flex items-center gap-6">
                    <div className="w-6 h-6 border-2 border-gray-300 rounded-full" />
                    <span className="text-neutral-400 text-xl">Add more options...</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Ask Question Button - Bottom Right */}
          <div className="flex justify-end mt-16">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleCreatePoll}
              disabled={!question.trim() || !options.every(opt => opt.trim())}
              className="bg-gradient-primary text-white px-16 py-5 rounded-full font-bold text-xl hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              Ask Question
            </motion.button>
          </div>
        </div>
      ) : (
        /* Active Poll Dashboard */
        <div>
          {/* Header */}
          <div className="bg-white shadow-sm border-b">
            <div className="max-w-6xl mx-auto px-4 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="bg-gradient-primary px-4 py-2 rounded-full">
                    <span className="text-white font-medium">⭐ Intervue Poll</span>
                  </div>
                  <span className="text-neutral-600">Teacher Dashboard</span>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setShowPastPolls(true)}
                    className="flex items-center gap-2 px-4 py-2 text-neutral-600 hover:text-primary-500 transition-colors"
                  >
                    <BarChart3 size={16} />
                    <span>Past Results</span>
                  </button>
                  <div className="flex items-center gap-2 text-sm text-neutral-600">
                    <Users size={16} />
                    <span>{connectedUsers.length} students online</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-6xl mx-auto p-6">
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Current Poll */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-2xl p-8 shadow-sm"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-neutral-800">Active Poll</h3>
                    <button
                      onClick={handleEndPoll}
                      className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
                    >
                      End Poll
                    </button>
                  </div>

                  <div className="mb-6">
                    <h4 className="text-lg font-semibold text-neutral-800 mb-4">
                      {currentPoll.question}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {currentPoll.options.map((option, index) => (
                        <div
                          key={index}
                          className="p-3 bg-gray-50 rounded-lg border"
                        >
                          <span className="text-neutral-700">{option}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {Object.keys(results).length > 0 && (
                    <div>
                      <h4 className="text-lg font-semibold text-neutral-800 mb-4">Live Results</h4>
                      <PollResults results={results} />
                    </div>
                  )}
                </motion.div>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Connected Students */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-white rounded-2xl p-6 shadow-sm"
                >
                  <h3 className="text-lg font-bold text-neutral-800 mb-4 flex items-center gap-2">
                    <Users size={20} />
                    Connected Students ({connectedUsers.length})
                  </h3>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {connectedUsers.map((student, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <span className="text-neutral-700">{student.name}</span>
                        <button
                          onClick={() => handleRemoveStudent(student.name)}
                          className="text-red-500 hover:text-red-700 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                    {connectedUsers.length === 0 && (
                      <p className="text-neutral-500 text-center py-4">No students connected</p>
                    )}
                  </div>
                </motion.div>

                {/* Statistics */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-white rounded-2xl p-6 shadow-sm"
                >
                  <h3 className="text-lg font-bold text-neutral-800 mb-4">Statistics</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-600">Total Polls Created</span>
                      <span className="font-semibold text-primary-500">{polls.length}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-600">Active Students</span>
                      <span className="font-semibold text-primary-500">{connectedUsers.length}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-600">Response Rate</span>
                      <span className="font-semibold text-primary-500">
                        {currentPoll && connectedUsers.length > 0 
                          ? `${Math.round((Object.keys(results).length / connectedUsers.length) * 100)}%`
                          : '0%'
                        }
                      </span>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <CreatePollModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        timeLimit={timeLimit}
      />
      <PastPollsModal
        isOpen={showPastPolls}
        onClose={() => setShowPastPolls(false)}
      />
    </div>
  );
};

export default TeacherDashboard;
