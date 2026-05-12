# Science Chatbot System Design
## LLM-Powered Domain-Specific Chatbot with Authentication & Chat History

---

## 1. System Overview

A web-based science chatbot system where authenticated users can ask science-related questions and receive responses from a lightweight LLM model. All conversations are persisted per user for future reference.

### Key Features:
- User authentication (registration & login)
- Domain-specific LLM (science questions only)
- Real-time chat interface
- Complete chat history per user
- Session management
- Conversation search/filtering

---

## 2. Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React/Vue)                  │
│  ┌──────────────┐  ┌──────────────┐  ┌─────────────────┐   │
│  │ Auth Pages   │  │ Chat UI      │  │ History View    │   │
│  │ (Login/Reg)  │  │ (Real-time)  │  │ (Past Chats)    │   │
│  └──────────────┘  └──────────────┘  └─────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↓ (HTTP/WebSocket)
┌─────────────────────────────────────────────────────────────┐
│                    Backend API Server                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │ Auth Service │  │ Chat Service │  │ History Service  │  │
│  │ (JWT/Session)│  │ (LLM Logic)  │  │ (CRUD Ops)       │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         Request Validation & Error Handling          │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
        ↓              ↓              
┌──────────────┐  ┌──────────────┐  
│  PostgreSQL  │  │  LLM Model   │  
│  Database    │  │  (Ollama)    │  
│                                │   
└──────────────┘  └──────────────┘  
```

---

## 3. Technology Stack

### Frontend
- **Framework**: React.js or Vue.js
- **State Management**: Redux / Context API / Vuex
- **Real-time Communication**: WebSocket (Socket.io) for live chat
- **UI Components**: Material-UI / Tailwind CSS
- **HTTP Client**: Axios / Fetch API

### Backend
- **Framework**: Node.js (Express) / Python (FastAPI/Flask) / Go
- **Language Recommendation**: Node.js Express (JavaScript/TypeScript)
- **Authentication**: JWT (JSON Web Tokens) + bcrypt for password hashing
- **WebSocket**: Socket.io for real-time chat
- **Rate Limiting**: express-rate-limit
- **Input Validation**: Joi / Yup / Pydantic

### Database
- **Primary**: PostgreSQL (relational data)
- **Extensions**: 
  - pgvector (for similarity search in future)
  - uuid-ossp (for unique IDs)
- **ORM**: Sequelize (Node) / SQLAlchemy (Python)
- **Migrations**: db-migrate / Alembic

### LLM & AI
- **Model Options**:
  - Ollama (simplest - runs local LLMs easily)
  - LlamaCPP (more control, faster inference)
  - Hugging Face Inference API (cloud-based)
- **Recommended Model**: 
  - Mistral 7B (fast, good quality)
  - Neural Chat 7B (optimized for conversations)
  - Phi-2 (extremely lightweight)
- **RAG System** (Optional): LangChain / LlamaIndex for domain-specific knowledge

### Infrastructure
- **Containerization**: Docker + Docker Compose
- **Server**: Linux Ubuntu 20.04+
- **Process Manager**: PM2 / Systemd
- **Reverse Proxy**: Nginx
- **Environment Management**: .env files

---

## 4. Database Schema

### Tables Structure

```sql
-- Users Table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  username VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  profile_picture_url VARCHAR(500)
);

-- Sessions Table
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(500) NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  device_info VARCHAR(255),
  ip_address VARCHAR(45)
);

-- Conversations Table
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255),
  summary TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_archived BOOLEAN DEFAULT false,
  domain_topic VARCHAR(100) DEFAULT 'general_science'
);

-- Messages Table
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role ENUM('user', 'assistant') NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  tokens_used INTEGER,
  is_edited BOOLEAN DEFAULT false,
  edited_at TIMESTAMP
);

-- Feedback Table (Optional - for improving model)
CREATE TABLE message_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  is_helpful BOOLEAN,
  feedback_text TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- System Logs Table (for monitoring)
CREATE TABLE system_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(100),
  details JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  severity ENUM('info', 'warning', 'error') DEFAULT 'info'
);

-- Create Indexes for Performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_token ON sessions(token);
CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_conversations_created_at ON conversations(created_at);
CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_user_id ON messages(user_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);
CREATE INDEX idx_message_feedback_message_id ON message_feedback(message_id);
```

---

## 5. Component Architecture

### 5.1 Authentication Service

**Responsibilities**:
- User registration with email validation
- Password hashing (bcrypt with salt rounds = 10)
- Login/Logout functionality
- JWT token generation & validation
- Session management

**Key Functions**:
```
- register(email, username, password): Promise<User>
- login(email, password): Promise<{user, token, expiresIn}>
- validateToken(token): Promise<User>
- logout(userId, token): Promise<void>
- refreshToken(oldToken): Promise<{newToken}>
- resetPassword(email): Promise<void>
```

### 5.2 LLM Service

**Responsibilities**:
- Query the local/remote LLM model
- Enforce domain-specific constraints (science only)
- Handle rate limiting per user
- Token counting (prompt + response)
- Error handling for model failures

**Key Functions**:
```
- generateResponse(userMessage, conversationContext): Promise<string>
- validateScientificQuestion(query): Promise<boolean>
- countTokens(text): number
- isOffTopic(query): Promise<boolean>
- getSystemPrompt(): string
```

**System Prompt Example**:
```
You are an expert Science Tutor AI. Your role is to answer 
scientific questions across domains including:
- Physics, Chemistry, Biology
- Earth Sciences, Astronomy
- Engineering, Mathematics

Guidelines:
1. Only answer science-related questions
2. Provide accurate, evidence-based information
3. Explain complex concepts in simple terms
4. Include relevant formulas or examples when helpful
5. If unsure, admit it honestly
6. Politely decline non-science questions

If a question is not science-related, respond with:
"I'm specialized in science questions. Your question seems 
outside my domain. Please ask science-related questions."
```

### 5.3 Chat Service

**Responsibilities**:
- Process user messages
- Manage conversation flow
- Integrate authentication + LLM service
- Handle WebSocket connections
- Implement typing indicators & read receipts

**Key Functions**:
```
- startConversation(userId, title?): Promise<Conversation>
- sendMessage(userId, conversationId, message): Promise<Message>
- getConversationMessages(conversationId): Promise<Message[]>
- editMessage(messageId, newContent): Promise<Message>
- deleteMessage(messageId): Promise<void>
```

### 5.4 History Service

**Responsibilities**:
- CRUD operations on conversations
- Message retrieval with pagination
- Search conversations by keyword/date
- Archive/restore conversations
- Export chat history

**Key Functions**:
```
- getUserConversations(userId, filters): Promise<Conversation[]>
- getConversationById(conversationId): Promise<Conversation>
- updateConversationTitle(conversationId, title): Promise<void>
- deleteConversation(conversationId): Promise<void>
- searchConversations(userId, query): Promise<Conversation[]>
- exportAsJSON(conversationId): Promise<JSON>
```

### 5.5 Validation & Middleware

**Responsibilities**:
- Request validation (body, params, headers)
- Authentication middleware
- Rate limiting
- CORS handling
- Error handling & logging

**Middleware Order**:
```
1. CORS Middleware
2. Body Parser
3. Request Logging
4. Rate Limiter
5. Authentication Check
6. Input Validation
7. Route Handler
8. Error Handler
```

---

## 6. API Endpoints Design

### Authentication Endpoints

```
POST /api/auth/register
  Body: { email, username, password, fullName }
  Response: { userId, email, token, expiresIn }

POST /api/auth/login
  Body: { email, password }
  Response: { userId, email, token, expiresIn }

POST /api/auth/logout
  Headers: { Authorization: "Bearer token" }
  Response: { message: "Logged out successfully" }

POST /api/auth/refresh
  Body: { token }
  Response: { newToken, expiresIn }

POST /api/auth/forgot-password
  Body: { email }
  Response: { message: "Reset link sent to email" }

POST /api/auth/reset-password
  Body: { token, newPassword }
  Response: { message: "Password reset successfully" }
```

### Chat Endpoints

```
POST /api/chats/conversations
  Headers: { Authorization: "Bearer token" }
  Body: { title? }
  Response: { conversationId, title, createdAt }

GET /api/chats/conversations
  Headers: { Authorization: "Bearer token" }
  Query: { page, limit, sort, archived }
  Response: { conversations: [...], totalCount, pageInfo }

GET /api/chats/conversations/:conversationId
  Headers: { Authorization: "Bearer token" }
  Response: { conversation, messages: [...] }

POST /api/chats/conversations/:conversationId/messages
  Headers: { Authorization: "Bearer token" }
  Body: { content }
  Response: { userMessage, assistantMessage }

GET /api/chats/conversations/:conversationId/messages
  Headers: { Authorization: "Bearer token" }
  Query: { page, limit, sort }
  Response: { messages: [...], pageInfo }

PUT /api/chats/messages/:messageId
  Headers: { Authorization: "Bearer token" }
  Body: { content }
  Response: { message }

DELETE /api/chats/messages/:messageId
  Headers: { Authorization: "Bearer token" }
  Response: { message: "Message deleted" }

PUT /api/chats/conversations/:conversationId
  Headers: { Authorization: "Bearer token" }
  Body: { title, isArchived }
  Response: { conversation }

DELETE /api/chats/conversations/:conversationId
  Headers: { Authorization: "Bearer token" }
  Response: { message: "Conversation deleted" }

GET /api/chats/search
  Headers: { Authorization: "Bearer token" }
  Query: { q, dateFrom, dateTo }
  Response: { conversations: [...], messages: [...] }

GET /api/chats/conversations/:conversationId/export
  Headers: { Authorization: "Bearer token" }
  Query: { format: "json" | "pdf" | "markdown" }
  Response: File download
```

### WebSocket Events (Real-time Chat)

```
Connect:
  socket.on('connect') -> emit 'user_connected'

User Sends Message:
  socket.emit('send_message', { 
    conversationId, 
    content 
  })
  -> Server: socket.emit('user_typing', { userId, isTyping: true })
  -> Server: socket.emit('assistant_typing', { isTyping: true })

Receive Response:
  socket.on('assistant_response', {
    messageId,
    content,
    tokens_used
  })

Receive History:
  socket.on('conversation_loaded', {
    messages: [...]
  })

Disconnect:
  socket.on('disconnect') -> emit 'user_disconnected'
```

---

## 7. Data Flow

### 7.1 Registration Flow

```
User Input (Registration Form)
    ↓
Frontend Validation
    ↓
POST /api/auth/register
    ↓
Backend Validation (email format, username uniqueness, password strength)
    ↓
Hash Password (bcrypt)
    ↓
Create User in Database
    ↓
Generate JWT Token
    ↓
Return Token + User Info
    ↓
Store Token in Client (localStorage/sessionStorage)
    ↓
Redirect to Chat Interface
```

### 7.2 Login Flow

```
User Input (Email, Password)
    ↓
POST /api/auth/login
    ↓
Find User by Email
    ↓
Compare Password Hash
    ↓
Create Session Record
    ↓
Generate JWT Token
    ↓
Return Token + User Info
    ↓
Store Token in Client
    ↓
Redirect to Chat / Load Conversations
```

### 7.3 Chat Message Flow

```
User Types Question
    ↓
Client: emit 'send_message' via WebSocket
    ↓
Backend Receives Message
    ↓
Validate User Authentication
    ↓
Validate Input (length, format)
    ↓
Save User Message to DB
    ↓
emit 'user_message_saved'
    ↓
Check Rate Limit
    ↓
Validate Domain (Is it science-related?)
    ↓
Query LLM Model
    ↓
Stream Response / Generate Complete Response
    ↓
Count Tokens
    ↓
Save Assistant Message to DB
    ↓
emit 'assistant_response'
    ↓
Update Conversation Last Updated Timestamp
    ↓
Display in Chat UI
```

### 7.4 Chat History Retrieval Flow

```
User Logs In Successfully
    ↓
Frontend Requests: GET /api/chats/conversations
    ↓
Backend Validates Token
    ↓
Query DB: SELECT conversations WHERE user_id = ?
    ↓
Apply Filters/Sorting/Pagination
    ↓
Return Conversations List
    ↓
Display in Sidebar
    ↓
User Clicks on Conversation
    ↓
Frontend Requests: GET /api/chats/conversations/:id/messages
    ↓
Backend Validates Access Rights
    ↓
Query DB: SELECT messages WHERE conversation_id = ?
    ↓
Apply Pagination (latest messages first)
    ↓
Return Messages
    ↓
Render Full Chat Thread
```



## 9. LLM Model Selection & Setup

### Recommended Models for Science Domain

| Model | Size | Speed | Quality | Memory | Recommendation |
|-------|------|-------|---------|--------|-----------------|
| Phi-2 | 2.7B | Very Fast | Good | 4GB | Best for resource-constrained |
| Neural Chat 7B | 7B | Fast | Very Good | 16GB | Best balanced choice |
| Mistral 7B | 7B | Fast | Excellent | 16GB | Best quality/speed ratio |
| Openchat 3.5 | 7B | Fast | Good | 16GB | Good alternative |
| Zephyr 7B | 7B | Fast | Very Good | 16GB | Good for conversations |

### Setup with Ollama (Recommended)

```bash
# Install Ollama
curl https://ollama.ai/install.sh | sh

# Download model
ollama pull mistral
# or
ollama pull neural-chat

# Run Ollama server
ollama serve
# Runs on http://localhost:11434

# Test API
curl http://localhost:11434/api/generate \
  -d '{"model":"mistral","prompt":"Tell me about photosynthesis"}'
```

### Node.js Integration

```javascript
const axios = require('axios');

async function queryLLM(userMessage, conversationContext) {
  const systemPrompt = `You are a Science Tutor AI...`;
  
  // Build context from conversation history
  let formattedContext = systemPrompt + "\n\n";
  conversationContext.forEach(msg => {
    formattedContext += `${msg.role}: ${msg.content}\n`;
  });
  formattedContext += `user: ${userMessage}\nassistant:`;

  try {
    const response = await axios.post('http://localhost:11434/api/generate', {
      model: 'mistral',
      prompt: formattedContext,
      stream: false,
      temperature: 0.7,
      num_predict: 512
    });

    return response.data.response;
  } catch (error) {
    console.error('LLM Error:', error);
    throw new Error('Failed to generate response');
  }
}
```

---

## 10. Deployment Architecture

### Development Environment
```
Local Machine
  ├── Frontend (npm start)
  ├── Backend (node index.js)
  ├── PostgreSQL (Docker)
  └── Ollama (Docker or local)
```

### Production Deployment

```
┌─────────────────────────────────────────┐
│         Nginx (Reverse Proxy)           │
│      Port 80 (HTTP) → 443 (HTTPS)      │
└──────────────────┬──────────────────────┘
                   │
        ┌──────────┴──────────┐
        ↓                     ↓
┌──────────────────┐  ┌──────────────────┐
│ Backend Node.js  │  │ Frontend (React) │
│ (Port 3000)      │  │ Static Files     │
│ 2-3 Instances    │  │ (S3 / Static)    │
│ PM2 Clustering   │  └──────────────────┘
└────────┬─────────┘
         │
    ┌────┴─────┐
    ↓          ↓
┌─────────┐  ┌──────────┐
│PostgreSQL│ │  Ollama  │
│ Database │ │  Server  │
└─────────┘  └──────────┘
```

### Docker Compose Setup

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: science_chatbot
      POSTGRES_USER: chatbot_user
      POSTGRES_PASSWORD: secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  ollama:
    image: ollama/ollama:latest
    volumes:
      - ollama_data:/root/.ollama
    ports:
      - "11434:11434"
    command: serve

  backend:
    build: .
    environment:
      NODE_ENV: production
      DATABASE_URL: postgresql://chatbot_user:password@postgres:5432/science_chatbot
      OLLAMA_URL: http://ollama:11434
      JWT_SECRET: your_secret_key
    ports:
      - "3000:3000"
    depends_on:
      - postgres
      - ollama
    restart: unless-stopped

  nginx:
    image: nginx:latest
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - backend
    restart: unless-stopped

volumes:
  postgres_data:
  ollama_data:
```





## 14. Summary Table

| Component | Technology | Purpose |
|-----------|------------|---------|
| Frontend | React + Socket.io | User interface & real-time chat |
| Backend | Node.js + Express | API server & business logic |
| Database | PostgreSQL | User data, conversations, messages |
| LLM | Ollama + Mistral 7B | Generate science responses |
| Auth | JWT  | User authentication & security |
| Real-time | WebSocket (Socket.io) | Live chat updates |
| Deployment | Docker + Nginx | Containerization & reverse proxy |


