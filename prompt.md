# AI Coding Assistant Prompt: Science Chatbot System Implementation

## CONTEXT
You are building a complete LLM-powered science chatbot system with user authentication and persistent chat history. The system design is documented separately. Your task is to implement the full working application following this specification.

## PROJECT REQUIREMENTS

### Overview
Build a web-based science chatbot with:
- User authentication (registration/login with JWT)
- Domain-specific LLM integration (science questions only)
- Real-time chat interface with WebSocket
- Complete chat history storage per user
- PostgreSQL database for persistence

### Technology Stack (NON-NEGOTIABLE)
- **Backend**: Node.js with Express.js (TypeScript recommended)
- **Frontend**: React.js with Tailwind CSS
- **Database**: PostgreSQL
- **LLM**: Ollama with Mistral 7B (or Neural Chat 7B)
- **Real-time**: Socket.io for WebSocket communication
- **Authentication**: JWT + bcrypt
- **ORM**: Sequelize (or Prisma)
- **Environment**: Docker + Docker Compose

---

## PHASE 1: BACKEND SETUP & DATABASE (Week 1)

### Task 1.1: Project Initialization
**What to do:**
- Create Node.js/Express project with TypeScript
- Set up proper folder structure:
  ```
  backend/
  ├── src/
  │   ├── config/
  │   │   ├── database.ts
  │   │   └── environment.ts
  │   ├── models/
  │   │   ├── User.ts
  │   │   ├── Session.ts
  │   │   ├── Conversation.ts
  │   │   └── Message.ts
  │   ├── services/
  │   │   ├── AuthService.ts
  │   │   ├── ChatService.ts
  │   │   ├── LLMService.ts
  │   │   └── HistoryService.ts
  │   ├── routes/
  │   │   ├── auth.ts
  │   │   ├── chat.ts
  │   │   └── history.ts
  │   ├── middleware/
  │   │   ├── auth.ts
  │   │   ├── validation.ts
  │   │   ├── errorHandler.ts
  │   │   └── rateLimiter.ts
  │   ├── utils/
  │   │   ├── logger.ts
  │   │   ├── validators.ts
  │   │   └── helpers.ts
  │   ├── types/
  │   │   └── index.ts
  │   └── index.ts
  ├── .env.example
  ├── package.json
  ├── tsconfig.json
  └── docker-compose.yml
  ```
- Install dependencies:
  ```
  express, pg, sequelize, bcryptjs, jsonwebtoken, 
  socket.io, axios, dotenv, joi, winston, express-rate-limit
  ```
- Create `.env` file with:
  ```
  NODE_ENV=development
  PORT=3000
  DATABASE_URL=postgresql://chatbot_user:password@localhost:5432/science_chatbot
  JWT_SECRET=your_very_secure_secret_key_here
  JWT_EXPIRY=15m
  REFRESH_TOKEN_EXPIRY=7d
  OLLAMA_URL=http://localhost:11434
  CORS_ORIGIN=http://localhost:3000
  LOG_LEVEL=info
  RATE_LIMIT_WINDOW=15
  RATE_LIMIT_MAX_REQUESTS=100
  ```

**Acceptance Criteria:**
- [ ] TypeScript configured and compiling
- [ ] All dependencies installed
- [ ] Folder structure matches specification
- [ ] .env file created with all variables
- [ ] `npm run dev` starts server without errors

---

### Task 1.2: Database Setup & Schema
**What to do:**
- Create PostgreSQL connection configuration
- Write database migration files using Sequelize migration system
- Create all models with proper relationships:

**Users Model:**
```
- id (UUID, primary key)
- email (VARCHAR, unique)
- username (VARCHAR, unique)
- password_hash (VARCHAR)
- full_name (VARCHAR)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
- last_login (TIMESTAMP)
- is_active (BOOLEAN)
- profile_picture_url (VARCHAR)
```

**Sessions Model:**
```
- id (UUID, primary key)
- user_id (UUID, foreign key → users)
- token (VARCHAR, unique)
- expires_at (TIMESTAMP)
- created_at (TIMESTAMP)
- device_info (VARCHAR)
- ip_address (VARCHAR)
```

**Conversations Model:**
```
- id (UUID, primary key)
- user_id (UUID, foreign key → users)
- title (VARCHAR)
- summary (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
- is_archived (BOOLEAN)
- domain_topic (VARCHAR) - e.g., 'general_science'
```

**Messages Model:**
```
- id (UUID, primary key)
- conversation_id (UUID, foreign key → conversations)
- user_id (UUID, foreign key → users)
- role (ENUM: 'user' | 'assistant')
- content (TEXT)
- created_at (TIMESTAMP)
- tokens_used (INTEGER)
- is_edited (BOOLEAN)
- edited_at (TIMESTAMP)
```

**Message Feedback Model (Optional):**
```
- id (UUID, primary key)
- message_id (UUID, foreign key → messages)
- rating (INTEGER: 1-5)
- is_helpful (BOOLEAN)
- feedback_text (TEXT)
- created_at (TIMESTAMP)
```

**Requirements:**
- Create proper indexes on: email, user_id, conversation_id, created_at
- Set up cascading deletes where appropriate
- Use UUID for all primary keys
- Add created_at/updated_at timestamps to all tables
- Write migration scripts for creating/dropping tables

**Acceptance Criteria:**
- [ ] All tables created successfully
- [ ] Proper relationships established
- [ ] Indexes created for performance
- [ ] Cascade delete rules implemented
- [ ] `npm run migrate:up` works
- [ ] Can verify schema in PostgreSQL

---

### Task 1.3: Sequelize Models Configuration
**What to do:**
- Create Sequelize model files with proper associations
- Each model should have:
  - Correct data types
  - Validations
  - Hooks (e.g., hash password before saving user)
  - Associations with other models

**Example Structure for User Model:**
```typescript
// Models should include:
- Define all attributes with types
- Add validations (email format, password min length)
- Create hooks (beforeCreate to hash password)
- Define associations (hasMany conversations)
- Export model properly
```

**Acceptance Criteria:**
- [ ] All 4 models created (Users, Sessions, Conversations, Messages)
- [ ] Associations defined (User → Conversations → Messages)
- [ ] Password hashing hook implemented
- [ ] Validations added
- [ ] Models export correctly

---

## PHASE 2: AUTHENTICATION SERVICE (Week 1)

### Task 2.1: Password Hashing & Utilities
**What to do:**
- Create utility functions for:
  - **hashPassword(password)**: Use bcrypt with 10 salt rounds
  - **comparePassword(plain, hash)**: Verify password against hash
  - **generateToken(userId)**: Create JWT token with 15m expiry
  - **generateRefreshToken(userId)**: Create refresh token with 7d expiry
  - **verifyToken(token)**: Validate JWT token
  - **validateEmail(email)**: Regex validation + basic checks
  - **validatePassword(password)**: Min 8 chars, 1 uppercase, 1 number, 1 special char

**Requirements:**
- All async functions should return Promise
- Error handling with descriptive messages
- Use constants for salt rounds and token expiry

**Acceptance Criteria:**
- [ ] All utility functions created
- [ ] Unit tests pass for each utility
- [ ] Password hashing works correctly
- [ ] JWT tokens validate properly

---

### Task 2.2: Authentication Service Implementation
**What to do:**
Create AuthService class with methods:

```typescript
class AuthService {
  // Register new user
  async register(email: string, username: string, password: string, fullName: string)
    - Validate input (email, username unique, password strength)
    - Hash password
    - Create user in database
    - Generate JWT token
    - Return user object + token
    - Throw appropriate errors for duplicates/invalid input

  // Login user
  async login(email: string, password: string)
    - Find user by email
    - Compare passwords
    - Check if user is active
    - Create session record
    - Update last_login timestamp
    - Generate JWT token
    - Return user object + token + expiry
    - Throw errors for invalid credentials

  // Logout user
  async logout(userId: string, token: string)
    - Delete session record
    - Log the logout event
    - Return success message

  // Refresh token
  async refreshToken(oldToken: string)
    - Verify old token is valid
    - Check if session still exists
    - Generate new token
    - Return new token + expiry

  // Validate token
  async validateToken(token: string)
    - Verify JWT signature
    - Check if session exists in database
    - Return user object if valid
    - Return null/throw if invalid

  // Forgot password
  async forgotPassword(email: string)
    - Find user by email
    - Generate temporary reset token (different from JWT)
    - Store reset token in database with expiry (1 hour)
    - Send email with reset link (mock for now)
    - Return success message

  // Reset password
  async resetPassword(resetToken: string, newPassword: string)
    - Validate reset token exists and not expired
    - Validate password strength
    - Hash new password
    - Update user password
    - Delete reset token
    - Return success message
}
```

**Requirements:**
- Proper error handling with custom error classes
- Logging for security events (login, logout, failed attempts)
- Input validation before database queries
- Rate limiting should be applied at middleware level (not here)

**Acceptance Criteria:**
- [ ] All methods implemented
- [ ] Error handling for all edge cases
- [ ] Logging implemented
- [ ] Can register new user
- [ ] Can login and receive token
- [ ] Can logout and invalidate token
- [ ] Token refresh works

---

### Task 2.3: Authentication Routes & Middleware
**What to do:**

**Create Authentication Middleware:**
```typescript
// Middleware: authMiddleware
- Extract token from Authorization header (Bearer scheme)
- Call AuthService.validateToken()
- Attach user object to request
- Pass to next middleware
- Return 401 if token invalid/missing

// Middleware: optionalAuth
- Same as authMiddleware but doesn't reject if no token
```

**Create Authentication Routes:**
```
POST /api/auth/register
  - Body validation (email, username, password, fullName)
  - Call AuthService.register()
  - Return: { userId, email, token, expiresIn }
  - Status: 201 Created
  - Errors: 400 Bad Request, 409 Conflict (duplicate)

POST /api/auth/login
  - Body validation (email, password)
  - Call AuthService.login()
  - Return: { userId, email, token, expiresIn }
  - Status: 200 OK
  - Errors: 401 Unauthorized, 400 Bad Request

POST /api/auth/logout
  - Require authMiddleware
  - Call AuthService.logout()
  - Return: { message: "Logged out successfully" }
  - Status: 200 OK

POST /api/auth/refresh
  - Body: { token }
  - Call AuthService.refreshToken()
  - Return: { token, expiresIn }
  - Status: 200 OK
  - Errors: 401 Unauthorized

POST /api/auth/forgot-password
  - Body validation (email)
  - Call AuthService.forgotPassword()
  - Return: { message: "Reset link sent to email" }
  - Status: 200 OK
  - Errors: 400 Bad Request

POST /api/auth/reset-password
  - Body validation (resetToken, newPassword)
  - Call AuthService.resetPassword()
  - Return: { message: "Password reset successfully" }
  - Status: 200 OK
  - Errors: 400 Bad Request, 401 Unauthorized
```

**Requirements:**
- Use Joi for request validation
- Return consistent error format: { error: string, code: string }
- Proper HTTP status codes
- Logging for all authentication events

**Acceptance Criteria:**
- [ ] All routes created
- [ ] Request validation working
- [ ] authMiddleware protects protected routes
- [ ] Can test all endpoints with Postman
- [ ] Error responses are consistent

---

## PHASE 3: LLM SERVICE (Week 1-2)

### Task 3.1: LLM Service Implementation
**What to do:**
Create LLMService class with methods:

```typescript
class LLMService {
  // Initialize connection to Ollama
  constructor() {
    this.ollamaUrl = process.env.OLLAMA_URL
    this.model = 'mistral' // or 'neural-chat'
    this.timeout = 30000 // 30 seconds
  }

  // Generate response from LLM
  async generateResponse(
    userMessage: string,
    conversationHistory: Array<{ role: string, content: string }>,
    userId: string
  ): Promise<{ response: string, tokensUsed: number }>
    - Build system prompt (science-focused)
    - Build conversation context from history
    - Validate question is science-related (optional: use classifier)
    - Call Ollama API with formatted prompt
    - Parse response
    - Count tokens (estimate: ~4 chars per token)
    - Return response + token count
    - Throw error if LLM fails or times out

  // Validate if question is science-related
  async validateScientificQuestion(query: string): Promise<boolean>
    - Check for science-related keywords
    - Optionally use LLM to classify
    - Return true if science question, false otherwise

  // Check if message is off-topic
  async isOffTopic(message: string): Promise<boolean>
    - Use keyword matching or simple classifier
    - Return true if off-topic, false otherwise

  // Get system prompt
  getSystemPrompt(): string
    - Return pre-defined science tutor prompt
    - Include instructions for domain-specific responses
    - Include guidelines for handling off-topic questions
}
```

**System Prompt Template:**
```
You are an expert Science Tutor AI specializing in helping students 
understand scientific concepts. Your role is to answer questions 
across all scientific domains including:

- Physics (mechanics, thermodynamics, electromagnetism, modern physics)
- Chemistry (organic, inorganic, physical chemistry)
- Biology (molecular, cellular, ecology, genetics)
- Earth Sciences (geology, meteorology, oceanography)
- Astronomy & Space Science
- Mathematics & Engineering
- Environmental Science

IMPORTANT RULES:
1. Only answer science-related questions. If a question is not science-related,
   politely respond: "I'm specialized in science questions. Your question 
   seems outside my domain. Please ask science-related questions."

2. Provide accurate, evidence-based information
3. Explain complex concepts in simple, easy-to-understand terms
4. Include relevant formulas, diagrams description, or examples when helpful
5. If you're unsure about something, be honest: "I'm not certain about this..."
6. Encourage further learning and critical thinking
7. Keep responses concise (under 200 words typically) unless asked for detail

RESPONSE FORMAT:
- Start with direct answer
- Provide explanation if complex
- Add example or analogy if helpful
- End with encouragement to ask follow-up questions

Current conversation context is provided below. Use it to maintain 
coherence and avoid repeating information.
```

**Requirements:**
- Handle Ollama API errors gracefully
- Implement timeout handling
- Token counting (can be approximate)
- Logging for all LLM queries
- No actual LLM calls during unit tests (mock them)

**Acceptance Criteria:**
- [ ] LLM Service class created
- [ ] Can connect to Ollama successfully
- [ ] Generates responses for science questions
- [ ] Rejects non-science questions gracefully
- [ ] Token counting implemented
- [ ] Error handling for LLM failures
- [ ] Logging implemented

---

### Task 3.2: Ollama Integration & Configuration
**What to do:**
- Create Ollama configuration file
- Document how to:
  - Install Ollama
  - Download Mistral model
  - Run Ollama server
  - Test Ollama API endpoint

**Create initialization script:**
```bash
#!/bin/bash
# Check if Ollama is running
# If not, provide instructions to start it
# Test connection to Ollama API
# Verify model is available
# Download model if not present
```

**Acceptance Criteria:**
- [ ] Ollama runs on localhost:11434
- [ ] Mistral model downloaded (~4GB)
- [ ] API endpoint responds to test queries
- [ ] Integration script provided

---

## PHASE 4: CHAT SERVICE & WEBSOCKET (Week 2)

### Task 4.1: Chat Service Implementation
**What to do:**
Create ChatService class with methods:

```typescript
class ChatService {
  // Create new conversation
  async startConversation(userId: string, title?: string): Promise<Conversation>
    - Create new conversation record
    - Set title or use default
    - Return conversation object
    - Log creation

  // Send message and get response
  async sendMessage(
    userId: string,
    conversationId: string,
    userMessage: string
  ): Promise<{ userMsg: Message, assistantMsg: Message }>
    - Verify user owns conversation (security check)
    - Validate message (length 1-4000 chars)
    - Check rate limit (100 msgs/user/day)
    - Save user message to database
    - Get conversation history (last 10 messages)
    - Call LLMService.generateResponse()
    - Validate response is science-related
    - Save assistant message to database
    - Update conversation's updated_at timestamp
    - Return both messages
    - Throw errors for validation failures

  // Get conversation messages
  async getConversationMessages(
    conversationId: string,
    userId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ messages: Message[], pageInfo }>
    - Verify user owns conversation
    - Query messages with pagination (newest first)
    - Return messages + pagination info
    - Throw 404 if conversation not found

  // Edit message
  async editMessage(
    messageId: string,
    userId: string,
    newContent: string
  ): Promise<Message>
    - Verify user owns message (via conversation ownership)
    - Validate new content
    - Check only user messages can be edited
    - Update message with new content
    - Set edited_at timestamp
    - Log edit event
    - Return updated message
    - Throw 403 if not owner

  // Delete message
  async deleteMessage(messageId: string, userId: string): Promise<void>
    - Verify user owns message
    - Delete message from database
    - If last message in conversation, update conversation updated_at
    - Log deletion
    - Throw 403 if not owner

  // Get rate limit status
  async checkRateLimit(userId: string): Promise<{ remaining: number, resetAt: Date }>
    - Count messages from user in last 24 hours
    - Return remaining quota
    - Return when quota resets
}
```

**Requirements:**
- Rate limiting: 100 messages per user per day
- Message length validation: 1-4000 characters
- Conversation ownership verification (security critical)
- Proper error handling with custom HTTP status codes
- Logging for all operations

**Acceptance Criteria:**
- [ ] Can create new conversation
- [ ] Can send message and receive response
- [ ] Can retrieve conversation history
- [ ] Can edit/delete messages
- [ ] Rate limiting enforced
- [ ] All ownership checks pass

---

### Task 4.2: WebSocket Setup with Socket.io
**What to do:**

**Configure Socket.io Server:**
```typescript
// In main Express app:
- Create Socket.io instance
- Configure CORS for frontend origin
- Set up socket connection handler
```

**Implement Socket Event Handlers:**
```typescript
socket.on('connect', (socket) => {
  // Authenticate socket connection
  // Extract JWT from query params
  // Verify user
  // Join user to room: `user_${userId}`
  // Log connection
  // Emit 'user_connected' to user
})

socket.on('load_conversation', (data) => {
  // data: { conversationId }
  // Verify user owns conversation
  // Load conversation messages
  // Emit 'conversation_loaded' with messages history
  // Join socket to conversation room: `conversation_${conversationId}`
})

socket.on('send_message', (data) => {
  // data: { conversationId, content }
  // Verify user owns conversation
  // Emit 'user_typing' to conversation room (show typing indicator)
  // Call ChatService.sendMessage()
  // Emit 'assistant_response' with message
  // Broadcast updated conversation to room
})

socket.on('user_typing', (data) => {
  // data: { conversationId, isTyping }
  // Broadcast to conversation room (for other users viewing same chat)
  // Include userId so room knows who's typing
})

socket.on('disconnect', (socket) => {
  // Log disconnection
  // Clean up any pending operations
  // Emit 'user_disconnected' to rooms
})

socket.on('error', (error) => {
  // Log socket errors
  // Emit error event to client
})
```

**Socket.io Rooms Strategy:**
```
- User room: `user_${userId}` - for user-specific events
- Conversation room: `conversation_${conversationId}` - for real-time chat
- Only sockets of conversation participants in conversation room
```

**Requirements:**
- JWT authentication in socket connection
- Proper error handling for all socket events
- Broadcast messages to relevant rooms only
- Logging for all socket events
- Timeout handling if LLM takes too long

**Acceptance Criteria:**
- [ ] Socket.io server initialized
- [ ] User can connect with JWT
- [ ] Can load conversation in real-time
- [ ] Can send message and receive response in real-time
- [ ] Typing indicators work
- [ ] Disconnect handled properly
- [ ] Test with WebSocket client

---

### Task 4.3: Chat Routes (REST API)
**What to do:**
Create REST endpoints for chat (in addition to WebSocket):

```
POST /api/chats/conversations
  - Require authMiddleware
  - Body: { title? }
  - Call ChatService.startConversation()
  - Return: { conversationId, title, createdAt }

GET /api/chats/conversations
  - Require authMiddleware
  - Query: { page=1, limit=10, sort='recent', archived=false }
  - Call HistoryService.getUserConversations()
  - Return: { conversations: [...], totalCount, pageInfo }

GET /api/chats/conversations/:conversationId
  - Require authMiddleware
  - Call ChatService.getConversationMessages()
  - Return: { conversation, messages: [...] }

POST /api/chats/conversations/:conversationId/messages
  - Require authMiddleware
  - Body: { content }
  - Call ChatService.sendMessage()
  - Return: { userMessage, assistantMessage }

GET /api/chats/conversations/:conversationId/messages
  - Require authMiddleware
  - Query: { page, limit }
  - Call ChatService.getConversationMessages()
  - Return: { messages, pageInfo }

PUT /api/chats/messages/:messageId
  - Require authMiddleware
  - Body: { content }
  - Call ChatService.editMessage()
  - Return: { message }

DELETE /api/chats/messages/:messageId
  - Require authMiddleware
  - Call ChatService.deleteMessage()
  - Return: { message: "Deleted successfully" }

PUT /api/chats/conversations/:conversationId
  - Require authMiddleware
  - Body: { title?, isArchived? }
  - Call HistoryService.updateConversation()
  - Return: { conversation }

DELETE /api/chats/conversations/:conversationId
  - Require authMiddleware
  - Call HistoryService.deleteConversation()
  - Return: { message: "Deleted successfully" }
```

**Requirements:**
- All endpoints protected with authMiddleware
- Proper input validation
- Consistent error responses
- Pagination for list endpoints
- HTTP status codes: 200, 201, 400, 401, 403, 404, 409

**Acceptance Criteria:**
- [ ] All endpoints functional
- [ ] Can test with Postman/Insomnia
- [ ] Authentication required for all endpoints
- [ ] Proper error responses

---

## PHASE 5: HISTORY SERVICE (Week 2)

### Task 5.1: History Service Implementation
**What to do:**
Create HistoryService class with methods:

```typescript
class HistoryService {
  // Get all user conversations
  async getUserConversations(
    userId: string,
    filters: {
      page?: number,
      limit?: number,
      sort?: 'recent' | 'oldest' | 'title',
      archived?: boolean
    }
  ): Promise<{ conversations: Conversation[], pageInfo }>
    - Query conversations for user
    - Apply filters
    - Sort by specified field
    - Apply pagination
    - Return conversations + pageInfo

  // Get single conversation
  async getConversationById(conversationId: string, userId: string): Promise<Conversation>
    - Verify user owns conversation
    - Return conversation
    - Throw 404 if not found

  // Update conversation
  async updateConversation(
    conversationId: string,
    userId: string,
    updates: { title?: string, isArchived?: boolean }
  ): Promise<Conversation>
    - Verify user owns conversation
    - Validate updates
    - Update conversation
    - Return updated conversation

  // Delete conversation
  async deleteConversation(conversationId: string, userId: string): Promise<void>
    - Verify user owns conversation
    - Delete conversation (cascades to messages)
    - Log deletion

  // Search conversations
  async searchConversations(
    userId: string,
    query: string,
    filters?: { dateFrom?: Date, dateTo?: Date }
  ): Promise<{ conversations: Conversation[], messages: Message[] }>
    - Search by conversation title (case-insensitive)
    - Search by message content (case-insensitive)
    - Apply date filters if provided
    - Return matching conversations and messages
    - Limit to user's own data

  // Export conversation
  async exportConversation(
    conversationId: string,
    userId: string,
    format: 'json' | 'markdown' | 'pdf'
  ): Promise<string | Buffer>
    - Verify user owns conversation
    - Get all messages
    - Format according to requested format
    - Return formatted data

  // Get conversation summary
  async getConversationSummary(conversationId: string, userId: string): Promise<string>
    - Verify user owns conversation
    - Get first and last few messages
    - Generate brief summary
    - Return summary (or store in DB)
}
```

**Requirements:**
- Full-text search on message content
- Case-insensitive search
- Date range filtering
- Export functionality in JSON and Markdown
- PDF export (use a library like pdfkit)
- Pagination for search results

**Acceptance Criteria:**
- [ ] Can search conversations
- [ ] Can export in JSON format
- [ ] Can export in Markdown format
- [ ] Pagination works for search results
- [ ] All ownership checks pass

---

## PHASE 6: FRONTEND - REACT APP (Week 2-3)

### Task 6.1: React Project Setup
**What to do:**
```bash
# Create React app
npx create-react-app frontend --template typescript

# Install dependencies
npm install axios socket.io-client react-router-dom tailwindcss
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

**Folder Structure:**
```
frontend/
├── src/
│   ├── components/
│   │   ├── Auth/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   ├── ForgotPassword.tsx
│   │   │   └── ResetPassword.tsx
│   │   ├── Chat/
│   │   │   ├── ChatPage.tsx
│   │   │   ├── ChatWindow.tsx
│   │   │   ├── MessageList.tsx
│   │   │   ├── MessageInput.tsx
│   │   │   └── TypingIndicator.tsx
│   │   ├── History/
│   │   │   ├── ConversationList.tsx
│   │   │   ├── ConversationItem.tsx
│   │   │   └── SearchBar.tsx
│   │   ├── Common/
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   └── ErrorAlert.tsx
│   │   └── ProtectedRoute.tsx
│   ├── services/
│   │   ├── api.ts
│   │   ├── authService.ts
│   │   ├── chatService.ts
│   │   └── socketService.ts
│   ├── context/
│   │   ├── AuthContext.tsx
│   │   └── ChatContext.tsx
│   ├── types/
│   │   └── index.ts
│   ├── App.tsx
│   ├── App.css
│   └── index.tsx
├── .env.local
├── tailwind.config.js
└── package.json
```

**Environment Variables (.env.local):**
```
REACT_APP_API_URL=http://localhost:3000/api
REACT_APP_SOCKET_URL=http://localhost:3000
```

**Acceptance Criteria:**
- [ ] React app created and running
- [ ] TypeScript configured
- [ ] Tailwind CSS set up
- [ ] Folder structure created
- [ ] All dependencies installed

---

### Task 6.2: Authentication Pages
**What to do:**

**Create LoginPage.tsx:**
- Email input field
- Password input field
- "Forgot Password?" link
- "Sign up" link
- Login button
- Loading state while logging in
- Error message display
- Form validation (email format, password non-empty)
- On successful login:
  - Save token to localStorage
  - Save user context
  - Redirect to /chat

**Create RegisterPage.tsx:**
- Email input
- Username input
- Full name input
- Password input
- Confirm password input
- Password strength indicator
- Terms & conditions checkbox
- Register button
- "Already have account?" login link
- Form validation
- Error message display
- Success message + redirect to login

**Create ForgotPassword.tsx:**
- Email input
- Submit button
- Show success message: "Reset link sent to email"

**Create ResetPassword.tsx:**
- Extract token from URL
- New password input
- Confirm password input
- Reset button
- Success message + redirect to login
- Error if token invalid/expired

**Requirements:**
- Form validation before submission
- Error handling with user-friendly messages
- Loading states (disable buttons, show spinner)
- No password stored in state (clear after use)
- Responsive design (mobile-friendly)

**Acceptance Criteria:**
- [ ] Can register new account
- [ ] Can login with email/password
- [ ] Can logout
- [ ] Can request password reset
- [ ] Can reset password
- [ ] Form validation works
- [ ] Error messages display properly

---

### Task 6.3: Chat Interface
**What to do:**

**Create ChatPage.tsx (Main Layout):**
- 2-column layout: sidebar (left) + chat window (right)
- Header with user info + logout button
- Loading state while loading conversations

**Create ConversationList.tsx (Sidebar):**
- List of user's conversations
- Each conversation shows:
  - Title (or auto-generated from first message)
  - Last message preview
  - Timestamp
  - Archive/Delete buttons
- "New Conversation" button
- Search conversations input
- Sort options (Recent, Oldest, Title)
- Archive filter toggle
- Click conversation to load chat

**Create ChatWindow.tsx (Main chat area):**
- Display current conversation
- MessageList component showing all messages
- MessageInput component at bottom
- Loading spinner while waiting for response
- Error message display
- Conversation title in header with edit/delete options

**Create MessageList.tsx:**
- Display all messages in conversation
- User messages on right (light background)
- Assistant messages on left (different background)
- Include timestamp for each message
- Edit button on user messages
- Delete button on user messages
- Copy button for easy copy
- Message selection for batch operations
- Auto-scroll to latest message
- Pagination/Load more older messages button

**Create MessageInput.tsx:**
- Text input field for user message
- "Send" button
- Character counter (show limit)
- Disabled state while waiting for response
- Show typing indicator message
- Clear input after sending
- Keyboard shortcut: Enter to send, Shift+Enter for new line

**Create TypingIndicator.tsx:**
- Show "AI is typing..." animation
- Three dots animation
- Show while waiting for response

**Requirements:**
- Real-time updates via WebSocket
- Handle connection/disconnection gracefully
- Show error if message fails to send
- Auto-scroll to latest message
- Responsive design for mobile

**Acceptance Criteria:**
- [ ] Can create new conversation
- [ ] Can see list of past conversations
- [ ] Can load conversation and see message history
- [ ] Can send message and receive response
- [ ] Typing indicator shows while waiting
- [ ] Can edit/delete own messages
- [ ] Can search conversations
- [ ] UI is responsive
- [ ] Real-time updates work

---

### Task 6.4: Context & State Management
**What to do:**

**Create AuthContext.tsx:**
```typescript
interface AuthContextType {
  user: User | null,
  token: string | null,
  loading: boolean,
  isAuthenticated: boolean,
  login: (email, password) => Promise<void>,
  register: (email, username, password, fullName) => Promise<void>,
  logout: () => void,
  forgotPassword: (email) => Promise<void>,
  resetPassword: (token, newPassword) => Promise<void>
}

// Use React Context + useReducer for state management
// Persist auth state to localStorage
// Auto-login if token exists
```

**Create ChatContext.tsx:**
```typescript
interface ChatContextType {
  conversations: Conversation[],
  currentConversation: Conversation | null,
  messages: Message[],
  loading: boolean,
  error: string | null,
  startConversation: () => Promise<void>,
  loadConversation: (conversationId) => Promise<void>,
  sendMessage: (content) => Promise<void>,
  editMessage: (messageId, content) => Promise<void>,
  deleteMessage: (messageId) => Promise<void>,
  updateConversation: (conversationId, updates) => Promise<void>,
  deleteConversation: (conversationId) => Promise<void>,
  searchConversations: (query) => Promise<void>
}

// Manage chat state
// Connect to WebSocket
// Sync with backend
```

**Requirements:**
- Persist auth to localStorage
- Auto-logout if token expires
- Error handling and logging

**Acceptance Criteria:**
- [ ] Can maintain user authentication state
- [ ] Can manage chat state
- [ ] State persists across page refresh

---

### Task 6.5: API Service Layer
**What to do:**

**Create api.ts (Axios instance):**
```typescript
- Create axios instance with baseURL
- Set default headers (Content-Type, Accept)
- Add request interceptor to include JWT token in Authorization header
- Add response interceptor to handle 401 and refresh token
- Handle errors globally
```

**Create authService.ts:**
```typescript
- register(email, username, password, fullName): Promise<{ token, user }>
- login(email, password): Promise<{ token, user }>
- logout(): Promise<void>
- refreshToken(token): Promise<{ token }>
- forgotPassword(email): Promise<void>
- resetPassword(resetToken, newPassword): Promise<void>
```

**Create chatService.ts:**
```typescript
- startConversation(title?): Promise<Conversation>
- getConversations(filters): Promise<{ conversations, pageInfo }>
- getConversation(id): Promise<Conversation>
- getMessages(conversationId, page): Promise<{ messages, pageInfo }>
- sendMessage(conversationId, content): Promise<Message>
- editMessage(messageId, content): Promise<Message>
- deleteMessage(messageId): Promise<void>
- updateConversation(id, updates): Promise<Conversation>
- deleteConversation(id): Promise<void>
- searchConversations(query): Promise<{ conversations, messages }>
```

**Create socketService.ts:**
```typescript
- initialize(token)
- connect()
- disconnect()
- loadConversation(conversationId)
- sendMessage(conversationId, content)
- on(event, handler)
- emit(event, data)
- isConnected(): boolean
```

**Requirements:**
- Proper error handling
- Type safety with TypeScript
- Token injection in all requests

**Acceptance Criteria:**
- [ ] All API calls working
- [ ] Error handling proper
- [ ] WebSocket integration working

---

## PHASE 7:  DEPLOYMENT (Week 3-4)



### Task 7.2: Frontend Testing
**What to do:**
- Write tests for components using React Testing Library
- Test user interactions:
  - Login/Register flow
  - Sending messages
  - Loading conversations
  - Editing/deleting messages

**Requirements:**
- Test user interactions (not implementation details)
- Mock API calls
- Mock WebSocket

**Acceptance Criteria:**
- [ ] Component tests pass
- [ ] User flows work correctly

---



### Task 7.4: Deployment
**What to do:**

**Docker Setup:**
- Create Dockerfile for backend
- Create Dockerfile for frontend
- Create docker-compose.yml with all services
- Test locally with Docker Compose

**Production Deployment:**
- Set up environment variables
- Use Nginx as reverse proxy
- Set up SSL certificates (Let's Encrypt)
- Configure logging
- Set up monitoring (optional)

**Acceptance Criteria:**
- [ ] `docker-compose up` runs entire system
- [ ] Frontend accessible at http://localhost
- [ ] Backend API accessible at http://localhost/api
- [ ] Database persists data
- [ ] Ollama runs in container or locally



## DELIVERABLES

1. Fully functional web application
2. Source code on GitHub/GitLab
3. Docker Compose configuration
4. Database schema & migration scripts
5. API documentation
6. User guide
7. Deployment instructions


---

**Start building! Good luck! 🚀**