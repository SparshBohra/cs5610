export type Role = "MEMBER" | "CRITIC";

export type SessionUser = {
  _id: string;
  username: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  bio?: string;
  role: Role;
  favoriteGenre?: string;
  outlet?: string;
  createdAt?: string;
};

export type PublicUser = {
  _id: string;
  username: string;
  firstName: string;
  lastName: string;
  bio?: string;
  role: Role;
  favoriteGenre?: string;
  outlet?: string;
  createdAt?: string;
};

export type Review = {
  _id: string;
  user: string;
  movieId: string;
  movieTitle: string;
  artwork?: string;
  text: string;
  rating: number;
  createdAt: string;
  authorName?: string;
};

export type Bookmark = {
  _id: string;
  user: string;
  movieId: string;
  movieTitle: string;
  artwork?: string;
  createdAt: string;
};

export type Movie = {
  id: string;
  title: string;
  artist: string;
  artwork: string;
  genre: string;
  releaseDate: string;
  description: string;
  price: number | null;
  currency: string;
};

export type ProfilePayload = {
  user: SessionUser;
  reviews: Review[];
  bookmarks: Bookmark[];
  following: PublicUser[];
  followers: PublicUser[];
  viewerFollows: boolean;
};
