import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronDown } from 'lucide-react';
import { useSocket } from '../hooks/useSocket';

const CreatePollModal = ({ isOpen, onClose, timeLimit }) => {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [selectedTimeLimit, setSelectedTimeLimit] = useState(timeLimit);
  const [showTimeDropdown, setShowTimeDropdown] = useState(false);
  const socket = useSocket();

  const timeOptions = [10, 30, 60, 90, 120, 180, 300];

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

  const handleSubmit = () => {
    if (question.trim() && options.every(opt => opt.trim()) && socket) {
      const poll = {
        id: Date.now().toString(),
        question: question.trim(),
        options: options.map(opt => opt.trim()),
        timeLimit: selectedTimeLimit,
        createdAt: new Date().toISOString(),
      };

      socket.emit('createPoll', poll);
      
      // Reset form
      setQuestion('');
      setOptions(['', '']);
      onClose();
    }
  };

  const isValid = question.trim() && options.every(opt => opt.trim());

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-neutral-100 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
          >
            {/* Close button */}
            <div className="flex justify-end p-6">
              <button
                onClick={onClose}
                className="p-2 hover:bg-white hover:bg-opacity-50 rounded-lg transition-colors"
              >
                <X size={24} className="text-neutral-600" />
              </button>
            </div>

            <div className="px-8 pb-8">
              {/* Header Badge */}
              <div className="flex justify-start mb-8">
                <div className="bg-gradient-primary px-6 py-2 rounded-full">
                  <span className="text-white font-medium flex items-center gap-2">
                    ⭐ Intervue Poll
                  </span>
                </div>
              </div>

              {/* Title and Description */}
              <div className="mb-8">
                <h1 className="text-4xl font-bold text-neutral-800 mb-4">
                  Let's Get Started
                </h1>
                <p className="text-neutral-600 text-lg max-w-3xl">
                  you'll have the ability to create and manage polls, ask questions, and monitor 
                  your students' responses in real-time.
                </p>
              </div>

              <div className="grid lg:grid-cols-2 gap-12">
                {/* Left Column */}
                <div className="space-y-8">
                  {/* Question Input */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <label className="text-lg font-semibold text-neutral-800">
                        Enter your question
                      </label>
                      <div className="relative">
                        <button
                          onClick={() => setShowTimeDropdown(!showTimeDropdown)}
                          className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border border-gray-200 hover:border-primary-300 transition-colors"
                        >
                          <span className="text-neutral-700">{selectedTimeLimit} seconds</span>
                          <ChevronDown size={16} className="text-neutral-600" />
                        </button>
                        
                        {showTimeDropdown && (
                          <div className="absolute top-full right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[140px]">
                            {timeOptions.map((time) => (
                              <button
                                key={time}
                                onClick={() => {
                                  setSelectedTimeLimit(time);
                                  setShowTimeDropdown(false);
                                }}
                                className="w-full px-4 py-2 text-left hover:bg-gray-50 transition-colors text-neutral-700"
                              >
                                {time} seconds
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="relative">
                      <textarea
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="What's your question?"
                        className="w-full h-32 p-4 bg-white rounded-2xl border border-gray-200 focus:border-primary-500 focus:outline-none resize-none text-neutral-800 placeholder-neutral-400"
                        maxLength={200}
                      />
                      <div className="absolute bottom-4 right-4 text-sm text-neutral-400">
                        {question.length}/200
                      </div>
                    </div>
                  </div>

                  {/* Edit Options */}
                  <div>
                    <h3 className="text-lg font-semibold text-neutral-800 mb-4">Edit Options</h3>
                    <div className="space-y-3">
                      {options.map((option, index) => (
                        <div key={index} className="flex items-center gap-4">
                          <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-medium">{index + 1}</span>
                          </div>
                          <input
                            type="text"
                            value={option}
                            onChange={(e) => updateOption(index, e.target.value)}
                            placeholder={`Option ${index + 1}`}
                            className="flex-1 p-3 bg-white rounded-xl border border-gray-200 focus:border-primary-500 focus:outline-none text-neutral-800 placeholder-neutral-400"
                          />
                        </div>
                      ))}
                    </div>

                    {options.length < 6 && (
                      <button
                        onClick={addOption}
                        className="mt-4 px-4 py-2 border border-primary-500 text-primary-500 rounded-full hover:bg-primary-50 transition-colors"
                      >
                        + Add More option
                      </button>
                    )}
                  </div>
                </div>

                {/* Right Column - Preview */}
                <div>
                  <h3 className="text-lg font-semibold text-neutral-800 mb-4">Is it Correct?</h3>
                  
                  {/* Preview of the poll */}
                  <div className="space-y-4">
                    {options.filter(opt => opt.trim()).map((option, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className="w-5 h-5 border-2 border-primary-500 rounded-full flex items-center justify-center">
                          {index === 0 && <div className="w-3 h-3 bg-primary-500 rounded-full" />}
                        </div>
                        <span className="text-neutral-700">{option || `Option ${index + 1}`}</span>
                      </div>
                    ))}
                    
                    {options.filter(opt => opt.trim()).length < 2 && (
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 border-2 border-gray-300 rounded-full" />
                        <span className="text-neutral-400">Add more options...</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Ask Question Button */}
              <div className="flex justify-end mt-8">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSubmit}
                  disabled={!isValid}
                  className="bg-gradient-primary text-white px-8 py-3 rounded-full font-medium hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Ask Question
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CreatePollModal;
