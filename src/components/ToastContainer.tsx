import React from 'react';
import { useAppSelector, useAppDispatch } from '../app/hooks';
import { removeToastItem } from '../features/toast/toastSlice';

const ToastContainer: React.FC = () => {
  const items = useAppSelector((s) => s.toast.items);
  const dispatch = useAppDispatch();

  if (items.length === 0) return null;

  return (
    <div className="toast-container">
      {items.map((t) => (
        <div key={t.id} className={`toast toast-${t.type || 'info'}`}>
          {t.message}
          <button className="toast-close" onClick={() => dispatch(removeToastItem(t.id))}>x</button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;