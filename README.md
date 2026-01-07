
# Loan Picks Dashboard 🏦

A smart, personalized loan discovery platform built with **Next.js 14**, **Supabase**, and **Generative AI**. This application allows users to view their top loan matches based on eligibility, filter through all available products, and chat with a context-aware AI assistant to understand specific loan terms.

---

<a href="https://youtu.be/aI2vEA6oNKc" target="_blank">
 <img src="https://img.youtube.com/vi/aI2vEA6oNKc/hqdefault.jpg" alt="Watch the video" width="480" height="270" border="10" />
</a>

## 🏗️ Architecture

The application follows a modern serverless architecture utilizing Next.js App Router for the frontend and API layer, Supabase for data persistence, and Groq (Llama 3) for the AI intelligence.

```mermaid
graph TD
    User[User Client] -->|Auth via Clerk| Middleware
    Middleware -->|Protected Routes| UI[Next.js UI with Shadcn]
    
    subgraph "Frontend Layer"
        UI -->|Fetch Data| DashboardPage
        UI -->|Filter| AllProductsPage
        UI -->|Chat Interaction| ChatSheet
    end
    
    subgraph "Backend Layer"
        ChatSheet -->|POST api ai ask| AIRoute[AI Route Handler]
    end
    
    subgraph "Data and AI Layer"
        AIRoute -->|Fetch Context| Supabase[(Supabase DB)]
        AIRoute -->|Generate Response| GroqAPI[Groq AI Llama 3]
        Supabase -->|Store History| ChatLogs[Chat Logs]
    end

```



🛠️ Tech Stack
--------------

-   **Framework:** Next.js 14 (App Router)

-   **Language:** TypeScript (Strict mode)

-   **Styling:** Tailwind CSS + shadcn/ui

-   **Database:** Supabase (PostgreSQL)

-   **Authentication:** Clerk

-   **AI Engine:** Groq SDK (Llama-3.3-70b)

-   **Deployment:** Vercel

* * * * *

🚀 Setup Instructions
---------------------

### 1\. Prerequisites

-   Node.js 18+ installed.

-   A **Supabase** project created.

-   A **Clerk** account for authentication.

-   A **Groq** API key for the AI chat.

### 2\. Installation

Clone the repository and install dependencies:

Bash

```
git clone <your-repo-url>
cd loan-dashboard
npm install

```

### 3\. Environment Configuration

Create a `.env.local` file in the root directory and add the following keys.

> **Note:** Use the values from your Supabase, Clerk, and Groq dashboards.

Code snippet

```
# .env.local

# Supabase (Database)
NEXT_PUBLIC_SUPABASE_URL=[https://your-project-id.supabase.co](https://your-project-id.supabase.co)
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key

# Clerk (Authentication)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Groq (AI Chat)
GROQ_API_KEY=gsk_...

```

### 4\. Database Setup

Go to your Supabase **SQL Editor** and run the following script to create the required tables and seed initial data.

SQL

```
-- 1. Enable UUID extension
create extension if not exists "uuid-ossp";

-- 2. Create Products Table
CREATE TABLE products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  bank TEXT NOT NULL,
  type TEXT CHECK (type IN ('personal','education','vehicle','home','credit_line','debt_consolidation')),
  rate_apr NUMERIC NOT NULL,
  min_income NUMERIC NOT NULL,
  min_credit_score INT NOT NULL,
  tenure_min_months INT DEFAULT 6,
  tenure_max_months INT DEFAULT 60,
  processing_fee_pct NUMERIC DEFAULT 0,
  prepayment_allowed BOOLEAN DEFAULT TRUE,
  disbursal_speed TEXT DEFAULT 'standard',
  docs_level TEXT DEFAULT 'standard',
  summary TEXT,
  faq JSONB DEFAULT '[]'::jsonb,
  terms JSONB DEFAULT '{}'::jsonb
);

-- 3. Create Users Table (Synced from Clerk)
CREATE TABLE users (
  id TEXT PRIMARY KEY, -- Stores Clerk User ID (string)
  email TEXT,
  display_name TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Create Chat History Table
CREATE TABLE ai_chat_messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id TEXT REFERENCES users(id),
  product_id UUID REFERENCES products(id),
  role TEXT CHECK (role IN ('user','assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Seed Data (10 Loan Products)
INSERT INTO products (name, bank, type, rate_apr, min_income, min_credit_score, summary, prepayment_allowed, disbursal_speed)
VALUES
('FastCash Personal', 'HDFC', 'personal', 10.5, 25000, 700, 'Quick personal loan for urgent needs.', true, 'fast'),
('EduFuture', 'SBI', 'education', 8.2, 15000, 650, 'Low interest education loan for students.', true, 'standard'),
('DreamHome', 'ICICI', 'home', 7.5, 50000, 750, 'Home loan with flexible tenure.', false, 'standard'),
('RideEasy', 'Axis', 'vehicle', 9.0, 30000, 680, 'Car loan with 100% on-road funding.', true, 'fast'),
('TechUpgrade', 'Kotak', 'personal', 11.0, 20000, 700, 'Small ticket loan for gadgets.', true, 'fast'),
('AgriGold', 'SBI', 'personal', 6.0, 10000, 600, 'Special rates for agricultural needs.', true, 'standard'),
('BizGrow', 'IndusInd', 'personal', 12.5, 100000, 720, 'Business expansion loan.', false, 'fast'),
('FlexiCredit', 'Bajaj', 'personal', 13.0, 25000, 650, 'Pre-approved credit line.', true, 'fast'),
('HomeRun', 'LIC', 'home', 7.8, 45000, 740, 'Govt backed home loan.', false, 'standard'),
('SuperBike', 'HDFC', 'vehicle', 9.5, 25000, 700, 'Two-wheeler loan with low downpayment.', true, 'fast');

-- 6. Disable RLS for Demo Purposes (Optional, for easier access)
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE ai_chat_messages DISABLE ROW LEVEL SECURITY;

```

### 5\. Run the Application

Bash

```
npm run dev

```

Open `http://localhost:3000` in your browser.

* * * * *

🏷️ Badge Logic
---------------

To help users quickly identify the best features of a loan, we assign dynamic badges to every product card. This logic is calculated on the client side in `src/components/ui/product-card.tsx`.

| **Badge** | **Condition** |
| --- | --- |
| 🟢 **Low APR** | Assigned if `rate_apr < 9%` |
| 🔵 **No Prepayment Fee** | Assigned if `prepayment_allowed` is `true` |
| 🟡 **Fast Disbursal** | Assigned if `disbursal_speed` equals `'fast'` |
| 🟣 **Low Credit OK** | Assigned if `min_credit_score < 700` |

* * * * *

🤖 AI Grounding Strategy
------------------------

The AI Chat feature is designed to be **context-aware** and **grounded**. It does not hallucinate general knowledge but strictly answers based on the specific loan product the user is viewing.

**How it works (`/api/ai/ask`):**

1.  **Context Injection:** When a user asks a question about a product (e.g., "AgriGold"), the backend fetches that specific product's row from Supabase using the `productId`.

2.  **System Prompt Construction:** We dynamically build a system prompt that includes the product's Name, Bank, APR, Income Requirements, and Summary.

    -   *Prompt Template:* "You are a helpful loan assistant. Answer based strictly on: {product_details}."

3.  **Persistence:** Every message (User and AI) is saved to the `ai_chat_messages` table in Supabase, linked to the User ID. This ensures that chat history is preserved across page reloads.

4.  **Fallback Mechanism:** If the database connection fails or times out, the system automatically falls back to a "Demo Mode" with hardcoded data to ensure the UI never breaks during a demo.

* * * * *

📹 Deliverables Checklist
-------------------------

-   [x] **Dashboard:** Shows "Top 5" picks and highlights the "Best Match".

-   [x] **All Products:** Search, Filter by APR, Income, and Credit Score.

-   [x] **AI Chat:** Contextual Q&A with history persistence.

-   [x] **Auth:** Clerk authentication with automatic Supabase user syncing.

-   [x] **Responsive:** Fully mobile-responsive UI using Shadcn Sheet and Grid.
