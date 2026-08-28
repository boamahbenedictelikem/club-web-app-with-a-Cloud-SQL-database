import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  addDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  orderBy,
  increment,
  Firestore
} from 'firebase/firestore';
import { getAuth, signInAnonymously, onAuthStateChanged, User } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { ClubRun, ClubMember, SquadGoal, RunAttendee, RunComment } from '../types';
import { INITIAL_RUNS, INITIAL_MEMBERS, INITIAL_SQUAD_GOAL } from './initialData';

// Initialize Firebase App
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const db: Firestore = getFirestore(app, firebaseConfig.firestoreDatabaseId || undefined);
export const firestoreDb = db;
export const auth = getAuth(app);

// Authenticate anonymously or persist current user
export const initAuth = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      try {
        const cred = await signInAnonymously(auth);
        callback(cred.user);
      } catch (err) {
        console.warn('Anonymous auth fallback mode:', err);
        callback(null);
      }
    } else {
      callback(user);
    }
  });
};

// Seed initial database collections if empty
export const seedDatabaseIfEmpty = async () => {
  try {
    const runsSnapshot = await getDocs(collection(db, 'runs'));
    if (runsSnapshot.empty) {
      console.log('Seeding initial runs into Firestore...');
      for (const run of INITIAL_RUNS) {
        await setDoc(doc(db, 'runs', run.id), run);
      }
    }

    const membersSnapshot = await getDocs(collection(db, 'members'));
    if (membersSnapshot.empty) {
      console.log('Seeding initial members into Firestore...');
      for (const member of INITIAL_MEMBERS) {
        await setDoc(doc(db, 'members', member.id), member);
      }
    }

    const goalSnapshot = await getDocs(collection(db, 'club_goals'));
    if (goalSnapshot.empty) {
      console.log('Seeding initial squad goal into Firestore...');
      await setDoc(doc(db, 'club_goals', INITIAL_SQUAD_GOAL.id || 'goal-october'), INITIAL_SQUAD_GOAL);
    }
  } catch (err) {
    console.warn('Firestore seeding notice (using local state fallback):', err);
  }
};

// Firestore subscriptions with local fallback
export const subscribeRuns = (onData: (runs: ClubRun[]) => void) => {
  try {
    const q = query(collection(db, 'runs'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const runsList = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as ClubRun));
        onData(runsList);
      } else {
        onData(INITIAL_RUNS);
      }
    }, (error) => {
      console.warn('Firestore run subscription fallback to initial:', error);
      onData(INITIAL_RUNS);
    });
  } catch (e) {
    console.warn('Error setting up runs listener:', e);
    onData(INITIAL_RUNS);
    return () => {};
  }
};

export const subscribeMembers = (onData: (members: ClubMember[]) => void) => {
  try {
    return onSnapshot(collection(db, 'members'), (snapshot) => {
      if (!snapshot.empty) {
        const memberList = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as ClubMember));
        memberList.sort((a, b) => b.totalKm - a.totalKm);
        onData(memberList);
      } else {
        onData(INITIAL_MEMBERS);
      }
    }, (error) => {
      console.warn('Firestore members subscription notice:', error);
      onData(INITIAL_MEMBERS);
    });
  } catch (e) {
    onData(INITIAL_MEMBERS);
    return () => {};
  }
};

export const subscribeSquadGoal = (onData: (goal: SquadGoal) => void) => {
  try {
    return onSnapshot(doc(db, 'club_goals', 'goal-october'), (snapshot) => {
      if (snapshot.exists()) {
        onData({ id: snapshot.id, ...snapshot.data() } as SquadGoal);
      } else {
        onData(INITIAL_SQUAD_GOAL);
      }
    }, (error) => {
      console.warn('Firestore goal subscription notice:', error);
      onData(INITIAL_SQUAD_GOAL);
    });
  } catch (e) {
    onData(INITIAL_SQUAD_GOAL);
    return () => {};
  }
};

// Actions: Post Run
export const createClubRun = async (runData: Omit<ClubRun, 'id' | 'createdAt'>) => {
  const newRun = {
    ...runData,
    createdAt: Date.now()
  };
  try {
    const docRef = await addDoc(collection(db, 'runs'), newRun);
    return docRef.id;
  } catch (err) {
    console.error('Error creating run in Firestore:', err);
    throw err;
  }
};

// Actions: Toggle RSVP
export const toggleRunRSVP = async (run: ClubRun, attendee: RunAttendee) => {
  const isAttending = run.attendees.some(a => a.userId === attendee.userId);
  const updatedAttendees = isAttending
    ? run.attendees.filter(a => a.userId !== attendee.userId)
    : [...run.attendees, attendee];

  try {
    const runRef = doc(db, 'runs', run.id);
    await updateDoc(runRef, {
      attendees: updatedAttendees
    });
    return !isAttending;
  } catch (err) {
    console.error('Error updating RSVP in Firestore:', err);
    throw err;
  }
};

// Actions: Add Comment to Run
export const addCommentToRun = async (runId: string, currentComments: RunComment[] = [], newComment: RunComment) => {
  try {
    const runRef = doc(db, 'runs', runId);
    await updateDoc(runRef, {
      comments: [...currentComments, newComment]
    });
  } catch (err) {
    console.error('Error adding comment:', err);
    throw err;
  }
};

// Actions: Delete Run
export const deleteClubRun = async (runId: string) => {
  try {
    await deleteDoc(doc(db, 'runs', runId));
  } catch (err) {
    console.error('Error deleting run:', err);
    throw err;
  }
};

// Actions: Log Kilometers to Squad Goal & Member
export const logMemberDistance = async (memberId: string, km: number) => {
  try {
    // Update goal
    const goalRef = doc(db, 'club_goals', 'goal-october');
    await updateDoc(goalRef, {
      currentKm: increment(km)
    });

    // Update member
    const memberRef = doc(db, 'members', memberId);
    await updateDoc(memberRef, {
      totalKm: increment(km),
      runsCount: increment(1)
    });
  } catch (err) {
    console.error('Error logging distance:', err);
    throw err;
  }
};

// Actions: Update Member Profile
export const saveMemberProfile = async (member: ClubMember) => {
  try {
    await setDoc(doc(db, 'members', member.id), member);
  } catch (err) {
    console.error('Error saving member:', err);
    throw err;
  }
};
