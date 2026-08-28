export type PaceCategory = 
  | 'Casual & Social (6:30+ /km)'
  | 'Moderate & Conversational (5:45 - 6:30 /km)'
  | 'Steady Cruise (5:00 - 5:45 /km)'
  | 'Tempo & Fast (4:15 - 5:00 /km)'
  | 'All Paces Welcome'
  | string;

export type RunSurface = 'Road' | 'Trail' | 'Track' | 'Mixed' | 'Park / Gravel';
export type RouteType = RunSurface;

export type ColorTheme = 'orange' | 'blue' | 'green' | 'pink' | 'yellow' | 'purple';

export interface RunAttendee {
  userId: string;
  userName: string;
  userAvatarColor: string;
  joinedAt: number;
}

export type Attendee = RunAttendee;

export interface RunComment {
  id: string;
  userId: string;
  userName: string;
  userAvatarColor: string;
  text: string;
  timestamp: number;
}

export interface ClubRun {
  id: string;
  title: string;
  description: string;
  date: string; // e.g. "Sat, Oct 19"
  isoDate?: string; // e.g. "2026-10-19"
  time: string; // e.g. "07:00 AM"
  distanceKm: number;
  pace: string;
  paceCategory: PaceCategory;
  location: string;
  meetingPoint: string;
  surface: RunSurface;
  elevationGainM?: number;
  hostId: string;
  hostName: string;
  hostAvatarColor: string;
  attendees: RunAttendee[];
  comments?: RunComment[];
  maxAttendees?: number;
  colorTheme: ColorTheme;
  createdAt: number;
}

export type RunEvent = ClubRun;

export interface ClubMember {
  id: string;
  name: string;
  avatarColor: string;
  initials: string;
  paceGroup: string;
  totalKm: number;
  runsCount: number;
  streakWeeks: number;
  favoriteSurface: RunSurface;
  joinedDate: string;
}

export type Member = ClubMember;

export interface SquadGoal {
  id?: string;
  month: string;
  monthName?: string;
  targetKm: number;
  currentKm: number;
  participantsCount?: number;
  title: string;
}

export interface FilterState {
  searchQuery: string;
  distanceRange: 'all' | 'under5' | '5to10' | '10to15' | '15plus';
  surface: 'all' | RunSurface;
  pace: 'all' | string;
  timeframe: 'all' | 'today' | 'weekend' | 'upcoming';
}
