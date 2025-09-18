
import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { addNote, subscribeToUserNotes, deleteNote, updateNote } from '../services/firestoreService';
import { sendEmailVerification } from 'firebase/auth';
import type { Note } from '../types';
import { ICONS } from '../constants';
import Spinner from '../components/common/Spinner';
import ConfirmationModal from '../components/common/ConfirmationModal';
import { useToast } from '../hooks/useToast';

const DashboardPage: React.FC = () => {
  const { currentUser } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSendingVerification, setIsSendingVerification] = useState(false);
  const { addToast } = useToast();

  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editedContent, setEditedContent] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);


  useEffect(() => {
    if (currentUser) {
      setLoading(true);
      const unsubscribe = subscribeToUserNotes(
        currentUser.uid,
        (userNotes) => {
          setNotes(userNotes);
          setLoading(false);
        },
        (error) => {
          console.error(error);
          setLoading(false);
          addToast('Failed to load notes. Check Firestore rules.', 'error');
        }
      );
      return () => unsubscribe(); // Cleanup subscription on unmount
    } else {
      setNotes([]);
      setLoading(false);
    }
  // addToast is stable from context; we only want to re-subscribe when user changes
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newNote.trim() === '' || !currentUser) return;

    setIsSubmitting(true);
    try {
      await addNote(currentUser.uid, newNote);
      setNewNote('');
      addToast('Note added successfully!', 'success');
    } catch (err) {
      addToast('Failed to add note.', 'error');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const openDeleteModal = (noteId: string) => {
    setNoteToDelete(noteId);
  };

  const closeDeleteModal = () => {
    setNoteToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!noteToDelete) return;
    setIsDeleting(true);
    try {
        await deleteNote(noteToDelete);
        addToast('Note deleted.', 'success');
    } catch (err) {
        addToast('Failed to delete note.', 'error');
        console.error(err);
    } finally {
        setIsDeleting(false);
        closeDeleteModal();
    }
  };

  const handleResendVerification = async () => {
    if (currentUser && !isSendingVerification) {
        setIsSendingVerification(true);
        try {
            await sendEmailVerification(currentUser);
            addToast('Verification email sent!', 'success');
        } catch (err) {
            addToast('Failed to send verification email.', 'error');
            console.error(err);
        } finally {
            setIsSendingVerification(false);
        }
    }
  };

  const handleEditStart = (note: Note) => {
    setEditingNoteId(note.id);
    setEditedContent(note.content);
  };

  const handleEditCancel = () => {
    setEditingNoteId(null);
    setEditedContent('');
  };

  const handleEditSave = async () => {
    if (!editingNoteId || editedContent.trim() === '') return;
    setIsUpdating(true);
    try {
      await updateNote(editingNoteId, editedContent);
      addToast('Note updated!', 'success');
      handleEditCancel(); // Reset state on success
    } catch (err) {
      addToast('Failed to update note.', 'error');
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };


  return (
    <div className="max-w-4xl mx-auto">
      {!currentUser?.emailVerified && (
        <div className="bg-cyan-100/60 dark:bg-slate-800/60 backdrop-blur-xl border-l-4 border-cyan-500 dark:border-cyan-400 text-cyan-800 dark:text-cyan-200 p-4 mb-8 rounded-r-lg shadow-lg" role="alert">
            <div className="flex items-center">
                <div className="py-1 text-cyan-600 dark:text-cyan-300">{ICONS.INFO}</div>
                <div className="ml-4">
                    <p className="font-bold">Verify Your Email Address</p>
                    <p className="text-sm">Please check your inbox for a verification link to complete your registration.</p>
                     <button
                        onClick={handleResendVerification}
                        disabled={isSendingVerification}
                        className="mt-2 px-3 py-1.5 text-xs font-semibold text-white bg-cyan-600/80 dark:bg-cyan-600/50 rounded-md shadow-sm hover:bg-cyan-500/80 dark:hover:bg-cyan-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        {isSendingVerification ? 'Sending...' : 'Resend Verification Email'}
                    </button>
                </div>
            </div>
        </div>
      )}
      <h1 className="text-4xl font-black text-slate-800 dark:text-slate-100 mb-2">Dashboard</h1>
      <p className="text-slate-600 dark:text-slate-400 mb-8">Welcome, <span className="text-indigo-600 dark:text-indigo-400 font-medium">{currentUser?.email}</span>. Here are your private notes.</p>
      
      <div className="bg-white/60 dark:bg-slate-800/50 backdrop-blur-xl p-6 rounded-xl shadow-2xl shadow-indigo-500/10 border border-slate-200 dark:border-slate-700 mb-8">
        <form onSubmit={handleSubmit}>
          <h2 className="text-xl font-semibold mb-4 text-slate-800 dark:text-slate-200">Add a New Note</h2>
          <textarea
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder={"What’s on your mind?"}
            className="block w-full appearance-none rounded-none border-b-2 border-slate-300 dark:border-slate-700 bg-transparent px-1 py-2 placeholder-slate-500 focus:border-cyan-400 focus:outline-none sm:text-sm text-slate-800 dark:text-slate-100 transition duration-300 mb-4"
            rows={3}
            disabled={!!editingNoteId}
          />
          <button
            type="submit"
            disabled={isSubmitting || !!editingNoteId}
            className="inline-flex items-center justify-center rounded-md border border-transparent bg-gradient-to-r from-indigo-600 to-purple-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:brightness-110 transition-transform transform hover:scale-[1.01] duration-300 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? <Spinner /> : 'Add Note'}
          </button>
        </form>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Your Notes</h2>
        {loading ? (
          <div className="text-center py-8">
            <Spinner />
          </div>
        ) : notes.length > 0 ? (
          notes.map((note) => (
            <div key={note.id} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl p-4 rounded-lg flex justify-between items-start border border-slate-200 dark:border-slate-700 hover:border-cyan-500/50 transition-colors duration-300">
                {editingNoteId === note.id ? (
                    <div className="w-full">
                        <textarea
                            value={editedContent}
                            onChange={(e) => setEditedContent(e.target.value)}
                            className="block w-full appearance-none rounded-md border border-slate-300 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-900/50 px-3 py-2 placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400 sm:text-sm text-slate-800 dark:text-slate-100 transition duration-300 mb-4"
                            rows={3}
                        />
                        <div className="flex items-center gap-2">
                             <button
                                onClick={handleEditSave}
                                disabled={isUpdating}
                                className="inline-flex items-center justify-center rounded-md border border-transparent bg-cyan-600 py-1.5 px-3 text-xs font-medium text-white shadow-sm hover:bg-cyan-500 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isUpdating ? <Spinner /> : 'Save'}
                            </button>
                            <button onClick={handleEditCancel} className="rounded-md border border-slate-300 dark:border-slate-600 py-1.5 px-3 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                                Cancel
                            </button>
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="flex-grow pr-4">
                            <p className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">{note.content}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">{new Date(note.createdAt).toLocaleString()}</p>
                        </div>
                        <div className="flex-shrink-0 flex items-center gap-2">
                            <button onClick={() => handleEditStart(note)} disabled={!!editingNoteId} className="text-slate-500 hover:text-cyan-500 dark:hover:text-cyan-400 p-1 rounded-full transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
                                {ICONS.EDIT}
                            </button>
                            <button onClick={() => openDeleteModal(note.id)} disabled={!!editingNoteId} className="text-slate-500 hover:text-red-500 dark:hover:text-red-400 p-1 rounded-full transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
                                {ICONS.TRASH}
                            </button>
                        </div>
                    </>
                )}
            </div>
           ))
         ) : (
           <p className="text-slate-600 dark:text-slate-400">No notes yet. Start by adding your first note above.</p>
        )}
      </div>

      <ConfirmationModal
        isOpen={!!noteToDelete}
        onClose={closeDeleteModal}
        onConfirm={handleConfirmDelete}
        title="Delete Note"
        message="Are you sure you want to delete this note? This action cannot be undone."
        isConfirming={isDeleting}
      />
    </div>
  );
};

export default DashboardPage;
