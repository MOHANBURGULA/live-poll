import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { setUser } from '../store/slices/authSlice';

const Welcome = () => {
  const [step, setStep] = useState('role'); // 'role' or 'name'
  const [selectedRole, setSelectedRole] = useState('');
  const [name, setName] = useState('');
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    if (role === 'teacher') {
      dispatch(setUser({ name: 'Teacher', role: 'teacher' }));
      navigate('/teacher');
    } else {
      setStep('name');
    }
  };

  const handleNameSubmit = () => {
    if (name.trim()) {
      dispatch(setUser({ name: name.trim(), role: 'student' }));
      navigate('/student');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-100 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl"
      >
        {/* Header Badge */}
        <div className="flex justify-center mb-8">
          <div className="bg-gradient-primary px-6 py-2 rounded-full">
            <span className="text-white font-medium flex items-center gap-2">
              ⭐ Intervue Poll
            </span>
          </div>
        </div>

        {step === 'role' ? (
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-neutral-800 mb-6">
              Welcome to the <span className="text-primary-500">Live Polling System</span>
            </h1>
            <p className="text-neutral-600 text-lg mb-12 max-w-xl mx-auto">
              Please select the role that best describes you to begin using the live polling system
            </p>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleRoleSelect('student')}
                className={`p-6 rounded-2xl border-2 cursor-pointer transition-all duration-300 ${
                  selectedRole === 'student' 
                    ? 'border-primary-500 bg-primary-50' 
                    : 'border-gray-200 bg-white hover:border-primary-300'
                }`}
              >
                <h3 className="text-xl font-semibold text-neutral-800 mb-3">I'm a Student</h3>
                <p className="text-neutral-600">
                  Submit answers and view live poll results in real-time, participate in interactive polls
                </p>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleRoleSelect('teacher')}
                className={`p-6 rounded-2xl border-2 cursor-pointer transition-all duration-300 ${
                  selectedRole === 'teacher' 
                    ? 'border-primary-500 bg-primary-50' 
                    : 'border-gray-200 bg-white hover:border-primary-300'
                }`}
              >
                <h3 className="text-xl font-semibold text-neutral-800 mb-3">I'm a Teacher</h3>
                <p className="text-neutral-600">
                  Create polls, manage questions, and view live poll results in real-time
                </p>
              </motion.div>
            </div>

            {selectedRole && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={() => handleRoleSelect(selectedRole)}
                className="bg-gradient-primary text-white px-8 py-3 rounded-full font-medium hover:shadow-lg transition-all duration-300"
              >
                Continue
              </motion.button>
            )}
          </div>
        ) : (
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-neutral-800 mb-6">
              Let's Get Started
            </h1>
            <p className="text-neutral-600 text-lg mb-12 max-w-xl mx-auto">
              If you're a student, you'll be able to <strong>submit your answers</strong>, participate in live polls, and see how your responses compare with your classmates
            </p>

            <div className="mb-8">
              <label className="block text-left text-neutral-800 font-medium mb-3">
                Enter your Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rahul Bajaj"
                className="w-full p-4 rounded-xl bg-white border border-gray-200 focus:border-primary-500 focus:outline-none transition-colors"
                onKeyPress={(e) => e.key === 'Enter' && handleNameSubmit()}
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleNameSubmit}
              disabled={!name.trim()}
              className="bg-gradient-primary text-white px-8 py-3 rounded-full font-medium hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue
            </motion.button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Welcome;
