import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import io from 'socket.io-client';
import {
  setCurrentPoll,
  updateResults,
  setTimeRemaining,
  setHasVoted,
  updateConnectedUsers,
  addPoll,
} from '../store/slices/pollSlice';
import { setKicked } from '../store/slices/authSlice';

export const useSocket = () => {
  const socketRef = useRef(null);
  const dispatch = useDispatch();
  const { user, role } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user && role) {
      // In a real implementation, this would connect to your backend
      // For now, we'll simulate socket events
      const mockSocket = {
        emit: (event, data) => {
          console.log('Mock emit:', event, data);
          
          // Simulate responses
          if (event === 'createPoll') {
            dispatch(setCurrentPoll(data));
            dispatch(addPoll(data));
            
            // Start countdown
            let timeLeft = data.timeLimit;
            const interval = setInterval(() => {
              timeLeft -= 1;
              dispatch(setTimeRemaining(timeLeft));
              
              if (timeLeft <= 0) {
                clearInterval(interval);
                // Show results
                dispatch(updateResults({
                  [data.options[0]]: Math.floor(Math.random() * 10) + 1,
                  [data.options[1]]: Math.floor(Math.random() * 8) + 1,
                  ...(data.options[2] && { [data.options[2]]: Math.floor(Math.random() * 6) + 1 }),
                  ...(data.options[3] && { [data.options[3]]: Math.floor(Math.random() * 4) + 1 }),
                }));
              }
            }, 1000);
          }
          
          if (event === 'submitAnswer') {
            dispatch(setHasVoted(true));
            // Simulate immediate result update
            setTimeout(() => {
              dispatch(updateResults({
                [data.answer]: 1,
                'Other Option': Math.floor(Math.random() * 5) + 1,
              }));
            }, 500);
          }

          if (event === 'removeStudent') {
            // Simulate kicking the student
            if (data === user) {
              dispatch(setKicked(true));
            }
          }
        },
        on: (event, callback) => {
          console.log('Mock listening for:', event);
        },
        disconnect: () => {
          console.log('Mock disconnect');
        }
      };

      socketRef.current = mockSocket;

      // Simulate connected users
      dispatch(updateConnectedUsers([
        { name: 'Alice Johnson', id: '1' },
        { name: 'Bob Smith', id: '2' },
        { name: 'Carol Davis', id: '3' },
        { name: user, id: '4' },
      ]));

      // Auto-create a sample poll for testing (only for students)
      if (role === 'student') {
        setTimeout(() => {
          const samplePoll = {
            id: 'sample-poll',
            question: 'Which planet is known as the Red Planet?',
            options: ['Mars', 'Venus', 'Jupiter', 'Saturn'],
            timeLimit: 60,
            createdAt: new Date().toISOString(),
          };
          dispatch(setCurrentPoll(samplePoll));
          dispatch(setTimeRemaining(60));
        }, 2000);
      }
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [user, role, dispatch]);

  return socketRef.current;
};
