import { collection, addDoc, query, where, getDocs, deleteDoc, doc, onSnapshot, updateDoc, type DocumentSnapshot } from 'firebase/firestore';
import { db } from './firebaseConfig';
import type { Note } from '../types';

const notesCollection = collection(db, 'notes');

// Define a minimal shape for Firestore document data we expect
type NoteDocData = {
  id?: string;
  userId?: string;
  content?: string;
  createdAt?: number | { toMillis?: () => number };
};

const mapDocToNote = (d: DocumentSnapshot<NoteDocData> | NoteDocData): Note => {
  const data: NoteDocData = (typeof (d as DocumentSnapshot).data === 'function')
    ? ((d as DocumentSnapshot<NoteDocData>).data() as NoteDocData)
    : (d as NoteDocData);

  const createdAtValue = data.createdAt;
  const createdAt =
    typeof createdAtValue === 'number'
      ? createdAtValue
      : typeof createdAtValue?.toMillis === 'function'
        ? createdAtValue.toMillis()
        : 0;
  return {
    id: (typeof (d as DocumentSnapshot).id === 'string' ? (d as DocumentSnapshot).id : undefined) ?? data.id ?? '',
    userId: data.userId ?? '',
    content: data.content ?? '',
    createdAt,
  } as Note;
};

export const addNote = async (userId: string, content: string): Promise<Note> => {
  const newNote = {
    userId,
    content,
    createdAt: Date.now(),
  };
  const docRef = await addDoc(notesCollection, newNote);
  return { id: docRef.id, ...newNote };
};

export const getUserNotes = async (userId: string): Promise<Note[]> => {
  const q = query(notesCollection, where('userId', '==', userId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((snap) => mapDocToNote(snap as DocumentSnapshot<NoteDocData>)).sort((a, b) => b.createdAt - a.createdAt);
};

export const subscribeToUserNotes = (
  userId: string,
  callback: (notes: Note[]) => void,
  onError?: (error: unknown) => void
) => {
  const q = query(notesCollection, where('userId', '==', userId));
  const unsubscribe = onSnapshot(
    q,
    (querySnapshot) => {
      const notes = querySnapshot.docs
        .map((snap) => mapDocToNote(snap as DocumentSnapshot<NoteDocData>))
        .sort((a, b) => b.createdAt - a.createdAt);
      callback(notes);
    },
    (error) => {
      if (onError) onError(error);
      else console.error('Error listening to notes collection: ', error);
    }
  );
  return unsubscribe;
};

export const updateNote = async (noteId: string, content: string): Promise<void> => {
  const noteDoc = doc(db, 'notes', noteId);
  await updateDoc(noteDoc, { content });
};

export const deleteNote = async (noteId: string): Promise<void> => {
  const noteDoc = doc(db, 'notes', noteId);
  await deleteDoc(noteDoc);
};