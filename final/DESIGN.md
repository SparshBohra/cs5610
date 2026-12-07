# Design

ReelNote is a song notebook. Search results come from the iTunes Search API. Accounts, reviews, bookmarks, and follows are stored in MongoDB.

## Classes

- Member: username, password, name, email, phone, bio, favoriteGenre
- Critic: username, password, name, email, phone, bio, outlet
- Song: iTunes id, title, artist, artwork, price, release date
- Review: author, song, rating, text, createdAt
- Bookmark: member, song
- Follow: follower, following

## Relationships

- A member or critic writes many reviews. A song has many reviews.
- Members and critics bookmark many songs. A song can be bookmarked by many people.
- A person follows many people, and a person can have many followers.
