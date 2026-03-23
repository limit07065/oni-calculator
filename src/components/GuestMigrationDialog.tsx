import { useState } from 'react';
import { db } from '@/db/schema';

interface GuestMigrationDialogProps {
  onClose: () => void;
  onMerge: () => Promise<void>;
  onKeepLocal: () => void;
  onDiscard: () => Promise<void>;
}

export default function GuestMigrationDialog({
  onClose,
  onMerge,
  onKeepLocal,
  onDiscard,
}: GuestMigrationDialogProps) {
  const [notesCount, setNotesCount] = useState(0);
  const [filesCount, setFilesCount] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  useState(() => {
    async function loadCounts() {
      const notes = await db.notes.count();
      const files = await db.files.count();
      setNotesCount(notes);
      setFilesCount(files);
    }
    loadCounts();
  });

  const handleMerge = async () => {
    setIsProcessing(true);
    try {
      await onMerge();
      onClose();
    } catch (error) {
      console.error('Error merging data:', error);
      alert('Failed to merge data. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDiscard = async () => {
    if (!window.confirm('Are you sure you want to discard all local data? This cannot be undone.')) {
      return;
    }
    
    setIsProcessing(true);
    try {
      await onDiscard();
      onClose();
    } catch (error) {
      console.error('Error discarding data:', error);
      alert('Failed to discard data. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full p-6 shadow-xl">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          Welcome! You have local data
        </h2>
        
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          We found {notesCount} notes and {filesCount} files on this device. What would you like to do with this data?
        </p>

        <div className="space-y-4 mb-6">
          <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:border-purple-500 transition-colors">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Merge with cloud data (Recommended)
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Upload your local data to the cloud and merge it with any existing data. Your data will be synced across all devices.
            </p>
            <button
              onClick={handleMerge}
              disabled={isProcessing}
              className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Processing...' : 'Merge Data'}
            </button>
          </div>

          <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:border-blue-500 transition-colors">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Keep local only
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Keep your data on this device only. It won't be synced to other devices or backed up to the cloud.
            </p>
            <button
              onClick={onKeepLocal}
              disabled={isProcessing}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Keep Local
            </button>
          </div>

          <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:border-red-500 transition-colors">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Discard local data
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Delete all local data and start fresh with your cloud data (if any). This action cannot be undone.
            </p>
            <button
              onClick={handleDiscard}
              disabled={isProcessing}
              className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Discard Data
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Decide Later
          </button>
        </div>
      </div>
    </div>
  );
}
