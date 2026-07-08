import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  Info,
  X,
  DollarSign,
  ShoppingCart,
  TrendingUp,
} from "lucide-react";
import useNotificationStore from "../hooks/useNotificationStore";

const NotificationToast = ({ notification, onClose }) => {
  const icons = {
    success: CheckCircle,
    error: XCircle,
    warning: AlertCircle,
    info: Info,
    purchase: ShoppingCart,
    sale: TrendingUp,
    earnings: DollarSign,
  };

  const colors = {
    success: "from-green-500 to-emerald-500",
    error: "from-red-500 to-pink-500",
    warning: "from-orange-500 to-yellow-500",
    info: "from-blue-500 to-cyan-500",
    purchase: "from-purple-500 to-pink-500",
    sale: "from-green-500 to-emerald-500",
    earnings: "from-yellow-500 to-orange-500",
  };

  const Icon = icons[notification.type] || Info;
  const gradient = colors[notification.type] || colors.info;

  useEffect(() => {
    if (notification.autoClose !== false) {
      const timer = setTimeout(() => {
        onClose();
      }, notification.duration || 5000);

      return () => clearTimeout(timer);
    }
  }, [notification, onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 50, scale: 0.8 }}
      className="glass-card border-2 border-purple-500/30 rounded-2xl shadow-2xl overflow-hidden max-w-md w-full"
    >
      <div className="flex items-start gap-4 p-6">
        <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>

        <div className="flex-1 min-w-0">
          <h4 className="text-white font-bold text-lg mb-1">
            {notification.title}
          </h4>
          {notification.message && (
            <p className="text-gray-300 text-sm">{notification.message}</p>
          )}
          {notification.txHash && (
            <a
              href={`https://etherscan.io/tx/${notification.txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-400 hover:text-purple-300 text-xs mt-2 inline-block font-mono"
            >
              View Transaction ↗
            </a>
          )}
        </div>

        <button
          onClick={onClose}
          className="p-2 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Progress Bar */}
      {notification.autoClose !== false && (
        <motion.div
          className={`h-1 bg-gradient-to-r ${gradient}`}
          initial={{ width: "100%" }}
          animate={{ width: "0%" }}
          transition={{
            duration: (notification.duration || 5000) / 1000,
            ease: "linear",
          }}
        />
      )}
    </motion.div>
  );
};

const NotificationContainer = () => {
  const [toasts, setToasts] = React.useState([]);

  // Listen to notification store
  const addNotification = useNotificationStore(
    (state) => state.addNotification
  );

  // Expose global notification function
  React.useEffect(() => {
    window.showNotification = (notification) => {
      const id = addNotification(notification);
      setToasts((prev) => [...prev, { ...notification, id }]);
    };

    return () => {
      delete window.showNotification;
    };
  }, [addNotification]);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  return (
    <div className="fixed bottom-8 right-8 z-50 space-y-4 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <NotificationToast
              notification={toast}
              onClose={() => removeToast(toast.id)}
            />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
};

// Helper functions for common notifications
export const notifySuccess = (title, message, options = {}) => {
  window.showNotification?.({
    type: "success",
    title,
    message,
    ...options,
  });
};

export const notifyError = (title, message, options = {}) => {
  window.showNotification?.({
    type: "error",
    title,
    message,
    ...options,
  });
};

export const notifyPurchase = (contentTitle, price, options = {}) => {
  window.showNotification?.({
    type: "purchase",
    title: "Purchase Successful!",
    message: `You've acquired a license for "${contentTitle}" for ${price} ETH`,
    ...options,
  });
};

export const notifySale = (contentTitle, price, options = {}) => {
  window.showNotification?.({
    type: "sale",
    title: "Content Sold!",
    message: `Your content "${contentTitle}" was sold for ${price} ETH`,
    ...options,
  });
};

export const notifyEarnings = (amount, options = {}) => {
  window.showNotification?.({
    type: "earnings",
    title: "Earnings Ready!",
    message: `You have ${amount} ETH ready to withdraw`,
    ...options,
  });
};

export default NotificationContainer;
