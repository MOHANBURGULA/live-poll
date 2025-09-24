import React from 'react';
import { motion } from 'framer-motion';

const KickedOut = () => {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        {/* Header Badge */}
        <div className="flex justify-center mb-8">
          <div className="bg-gradient-primary px-6 py-2 rounded-full shadow-lg">
            <span className="text-white font-medium flex items-center gap-2">
              ⭐ Intervue Poll
            </span>
          </div>
        </div>

        <h1 className="text-5xl font-bold text-neutral-800 mb-6">
          You've been Kicked out!
        </h1>
        <p className="text-neutral-600 text-lg max-w-md mx-auto">
          Looks like the teacher had removed you from the poll system. Please Try again sometime.
        </p>
      </motion.div>
    </div>
  );
};

export default KickedOut;
