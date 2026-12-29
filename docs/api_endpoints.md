# API Endpoint Specifications

Base URL: `/api/v1`

---

## 1. Authentication Endpoints (`/auth`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Register a new user account | Public |
| `POST` | `/auth/login` | Authenticate credentials & return JWT | Public |
| `POST` | `/auth/google` | Authenticate with a Google ID token | Public |
| `GET` | `/auth/me` | Fetch currently authenticated user profile | Authenticated |

---

## 2. Blog Endpoints (`/blogs`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/blogs?page=0&size=10` | Get paginated list of published blogs | Public |
| `GET` | `/blogs/{id}` | Get blog by ID (increments view count) | Public |
| `GET` | `/blogs/slug/{slug}` | Get blog by unique slug (increments view count) | Public |
| `POST` | `/blogs` | Create a new blog post (Draft or Published) | Author / Admin |
| `PUT` | `/blogs/{id}` | Update existing blog post | Author (Owner) / Admin |
| `DELETE` | `/blogs/{id}` | Delete blog post (also removes its comments, likes & bookmarks) | Author (Owner) / Admin |
| `GET` | `/blogs/my-blogs` | List blogs created by authenticated author | Authenticated |

---

## 3. Category Endpoints (`/categories`)

Each category in the response includes its nested `subCategories` array (`id`, `name`, `slug`, `description`).

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/categories` | List all blog categories with their sub-categories | Public |
| `GET` | `/categories/{id}` | Get category details by ID | Public |
| `GET` | `/categories/slug/{slug}` | Get category details by slug | Public |
| `POST` | `/categories` | Create new category | Admin |
| `PUT` | `/categories/{id}` | Update existing category | Admin |
| `DELETE` | `/categories/{id}` | Delete category (blocked while articles are still assigned to it) | Admin |
| `POST` | `/categories/{categoryId}/subcategories` | Add a sub-category to a main category | Admin |
| `DELETE` | `/categories/subcategories/{subCategoryId}` | Remove a sub-category | Admin |

**Sub-category request body**

```json
{
  "name": "LLMs & GenAI",
  "description": "Transformer models, prompt engineering, and agent systems."
}
```

---

## 4. Tag Endpoints (`/tags`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/tags` | List all tags | Public |
| `GET` | `/tags/{id}` | Get tag by ID | Public |
| `POST` | `/tags` | Create new tag | Admin |

---

## 5. Comment Endpoints (`/comments`)

Comments are returned as safe DTOs containing `id`, `content`, `authorId`, `authorName`, `authorUsername`, `authorAvatar`, `blogId`, and `createdAt` (never the user's password or email).

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/blogs/{blogId}/comments` | Get all comments for a blog | Public |
| `POST` | `/blogs/{blogId}/comments` | Add comment to a blog | Authenticated |
| `DELETE` | `/comments/{commentId}` | Delete comment | Comment Owner / Admin |

---

## 6. Like & Bookmark Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/blogs/{blogId}/like` | Toggle like for a blog — returns `{ liked, totalLikes }` | Authenticated |
| `GET` | `/blogs/{blogId}/like-count` | Get like count and current user's liked state — `{ totalLikes, liked }` | Public (auth-aware) |
| `POST` | `/blogs/{blogId}/bookmark` | Toggle bookmark status — returns `{ bookmarked }` | Authenticated |
| `GET` | `/bookmarks/my-bookmarks` | List bookmarked blogs for the current user | Authenticated |

---

## 7. Search Endpoints (`/search`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/search?q={query}` | Search blogs by title, content, or summary | Public |
| `GET` | `/search/category/{slug}` | Filter published blogs by category slug | Public |
| `GET` | `/search/tag/{slug}` | Filter published blogs by tag slug | Public |

---

## 8. Event Endpoints (`/events`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/events` | List events. Optional filters: `category`, `subCategory`, `status` | Public |
| `GET` | `/events/{id}` | Get event by ID | Public |
| `POST` | `/events` | Create a new event (`status` defaults to `UPCOMING`) | Author / Admin |
| `PUT` | `/events/{id}` | Update an event | Author / Admin |
| `DELETE` | `/events/{id}` | Delete an event | Author / Admin |

**Event request body**

```json
{
  "title": "Global AI Summit",
  "description": "Keynotes, labs and demos on LLM agents.",
  "categoryName": "AI & Machine Learning",
  "subCategoryName": "LLMs & GenAI",
  "eventDate": "2027-01-21",
  "eventTime": "10:00 AM PST",
  "location": "Moscone Center, San Francisco",
  "registrationUrl": "https://example.com/ai-summit",
  "status": "UPCOMING",
  "organizer": "Keryx Events Desk",
  "coverImageUrl": "https://example.com/cover.jpg"
}
```

`title`, `categoryName`, `subCategoryName`, `eventDate`, and `location` are required. Allowed `status` values: `UPCOMING`, `ONGOING`, `COMPLETED`, `CANCELLED`.

---

## 9. News Endpoints (`/news`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/news` | List news. Optional filters: `category`, `subCategory`, `sort` (`newest`, `oldest`, `popular`) | Public |
| `GET` | `/news/latest?limit=10` | Latest news stories | Public |
| `GET` | `/news/breaking` | Breaking news stories | Public |
| `GET` | `/news/trending` | Trending news stories | Public |
| `GET` | `/news/top-stories` | Top stories | Public |
| `GET` | `/news/search?q={query}` | Search news stories | Public |
| `GET` | `/news/{idOrSlug}` | Get news by ID or slug (increments view count) | Public |
| `POST` | `/news` | Create a news story | Author / Admin |
| `PUT` | `/news/{id}` | Update a news story | Author / Admin |
| `DELETE` | `/news/{id}` | Delete a news story | Author / Admin |

---

## 10. User Profile Endpoints (`/users`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/users/{id}` | Get public user profile by ID | Public |
| `GET` | `/users/username/{username}` | Get public user profile by username | Public |
| `PUT` | `/users/profile` | Update own profile (`fullName`, `bio`, `avatarUrl`) | Authenticated |

---

## 11. Admin Endpoints (`/admin`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/admin/stats` | Platform metrics: `totalUsers`, `totalAuthors`, `totalBlogs`, `totalComments`, `totalLikes`, `totalBookmarks`, `totalCategories`, `totalEvents`, `totalNews` | Admin |
| `GET` | `/admin/users` | List all platform users | Admin |
| `PUT` | `/admin/users/{userId}/role?role=ROLE_AUTHOR` | Change user role (`ROLE_USER`, `ROLE_AUTHOR`, `ROLE_ADMIN`) | Admin |
| `PUT` | `/admin/users/{userId}/status?enabled=false` | Suspend / re-activate a user account | Admin |
| `DELETE` | `/admin/users/{userId}` | Delete user account (cascades their blogs, comments, likes & bookmarks) | Admin |
| `DELETE` | `/admin/blogs/{blogId}` | Delete any article along with its comments, likes & bookmarks | Admin |
