import { useState } from 'react';
import { useAuthStore } from '../store/auth.store';
import { useNavigate } from 'react-router-dom';

export function useRequireAuth() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const requireAuth = () => {
    // If user is already logged in, don't show modal
    if (user) {
      return;
    }
    // Otherwise show login modal
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  return { requireAuth, isModalOpen, closeModal };
}