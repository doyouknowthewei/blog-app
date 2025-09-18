# Blog App with Authentication, Reactions, and Comments

A full-stack blog application built with React, Node.js, Express, and MongoDB. Features user authentication, blog posting, reactions, nested comments, and admin management.

## Features

- ✅ **User Authentication**: Sign-up, login, logout with JWT tokens
- ✅ **Profile Management**: Update name, email, and password
- ✅ **Blog Posting**: Create, edit, delete posts (users can only edit their own)
- ✅ **Multiple Reactions**: 5 reaction types (like, love, laugh, angry, sad)
- ✅ **Nested Comments**: Add comments and reply to comments
- ✅ **Authorization**: Users can only edit their own posts
- ✅ **Admin Panel**: Admin accounts can delete any post and ban/unban users
- ✅ **Responsive UI**: Clean, modern interface using Tailwind CSS
- ✅ **Security**: Password hashing with bcrypt, protected routes

## Tech Stack

### Backend

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **cors** - Cross-origin resource sharing

### Frontend

- **React** - UI framework
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **Heroicons** - Icons
- **React Toastify** - Notifications

## Installation & Setup

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (running locally or MongoDB Atlas)
- Git

### Backend Setup

1. **Navigate to backend directory**

   ```bash
   cd backend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment Variables**

   ```bash
   cp .env.example .env
   ```

   Update the `.env` file with your values:

   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/blogapp
   JWT_SECRET=your_super_secure_jwt_secret_key_here
   ```

4. **Start the backend server**

   ```bash
   # Development mode with auto-restart
   npm run dev

   # Production mode
   npm start
   ```

   The backend will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**

   ```bash
   cd frontend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment Variables**

   ```bash
   cp .env.example .env
   ```

   Update the `.env` file:

   ```
   REACT_APP_API_URL=http://localhost:5000/api
   ```

4. **Start the frontend development server**

   ```bash
   npm start
   ```

   The frontend will run on `http://localhost:3000`

## Demo Accounts

For testing purposes, you can create these demo accounts or use the registration form:

**Admin Account:**

- Email: admin@example.com
- Password: password123

**Regular User:**

- Email: user@example.com
- Password: password123

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### User Management

- `PUT /api/users/profile` - Update user profile
- `GET /api/users/admin/users` - Get all users (admin only)
- `PUT /api/users/admin/users/:id/toggle-ban` - Ban/unban user (admin only)

### Posts

- `GET /api/posts` - Get all posts
- `GET /api/posts/:id` - Get single post
- `POST /api/posts` - Create new post (auth required)
- `PUT /api/posts/:id` - Update post (owner only)
- `DELETE /api/posts/:id` - Delete post (owner or admin)

### Reactions

- `POST /api/reactions/:postId` - Add/update reaction (auth required)
- `DELETE /api/reactions/:postId` - Remove reaction (auth required)
- `GET /api/reactions/:postId/user` - Get user's reaction on post

### Comments

- `GET /api/comments/post/:postId` - Get comments for post
- `POST /api/comments` - Create comment (auth required)
- `PUT /api/comments/:id` - Update comment (owner only)
- `DELETE /api/comments/:id` - Delete comment (owner or admin)

## Project Structure

```
blog-app/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Post.js
│   │   └── Comment.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── posts.js
│   │   ├── comments.js
│   │   └── reactions.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.js
    │   │   ├── PostCard.js
    │   │   ├── ReactionButtons.js
    │   │   ├── CommentSection.js
    │   │   └── ProtectedRoute.js
    │   ├── pages/
    │   │   ├── Home.js
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── Profile.js
    │   │   ├── CreatePost.js
    │   │   ├── EditPost.js
    │   │   ├── PostDetail.js
    │   │   └── AdminPanel.js
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── utils/
    │   │   └── dateUtils.js
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    ├── package.json
    ├── tailwind.config.js
    └── .env.example
```

## Key Features Explained

### Authentication & Authorization

- JWT-based authentication with secure password hashing
- Protected routes that require authentication
- Role-based access (admin vs regular users)
- Users can only edit/delete their own content

### Reactions System

- 5 different reaction types: like, love, laugh, angry, sad
- Users can only have one reaction per post
- Real-time reaction counts
- Smooth UI interactions

### Nested Comments

- Unlimited comment threading (limited to 3 levels in UI for readability)
- Reply to any comment
- Edit/delete your own comments
- Admins can delete any comment

### Admin Features

- User management (ban/unban users)
- Content moderation (delete any post)
- Dashboard with statistics
- User and post overview

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Input validation and sanitization
- CORS protection
- Protected API endpoints
- XSS protection through React

## Responsive Design

The application is fully responsive and works on:

- Desktop computers
- Tablets
- Mobile phones

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

If you encounter any issues or have questions, please open an issue on GitHub.
