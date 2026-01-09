# LearnWithKids v2

An interactive educational platform designed for children with a professional parent dashboard. Built with Next.js 16, TypeScript, Tailwind CSS, and Framer Motion.

## 🎨 Design System

### Typography

- **Parent Zone**: Inter font - Clean, modern, professional
- **Kids Zone**: Nunito font - Rounded, friendly, playful

### Color Palette

**Parent Zone (Professional & Trustworthy)**

- Primary: Dark Blue (#1e40af)
- Secondary: Gray tones
- Accent: Light Blue (#3b82f6)
- Background: White & Light Gray

**Kids Zone (Bright & Stimulating)**

- Primary: Bright Red (#ef4444)
- Secondary: Lemon Yellow (#fbbf24)
- Success: Lime Green (#84cc16)
- Accent: Orange (#f97316)

### Icons

- **Parent Zone**: Outline icons from Lucide React
- **Kids Zone**: Large emoji-based icons and illustrations

## 🚀 Features

### Authentication Flow

1. **Login Page** - Split screen with illustration and form
2. **Profile Selector** - Netflix-style learner selection with hover effects

### Parent Dashboard

- **Sidebar Navigation** with menu items:
  - Overview (Dashboard Home)
  - My Kids (Child Management - CRUD)
  - Lesson Library (Vocabulary + Custom Lessons)
  - Reports (Analytics + Heatmap)
  - Settings (Account + Parent Gate PIN)
- **Dashboard Features**:
  - Statistics cards (study time, words learned, most diligent child)
  - Weekly activity bar chart
  - Difficult words tracking
  - Recent activities feed
- **My Kids Page** ✨:
  - CRUD operations for child profiles
  - Avatar library (20 cartoon emojis)
  - Year of birth selector (auto-calculates age)
  - Voice preference (Male/Female for TTS)
  - View detailed progress per child
  - Delete confirmation dialogs
- **Library Page**:
  - Grid of vocabulary sets with emoji illustrations
  - Search and category filtering
  - Toggle assignment to children
  - Real-time assignment management
  - **Custom Lesson Creation** ✨ (3-step wizard):
    - Step 1: Set lesson info (name, description, icon, category)
    - Step 2: Add words (English/Vietnamese, image options, audio options)
    - Step 3: Review and save
- **Reports Page** ✨:
  - Child selector dropdown
  - Time filters (Today/This Week/This Month)
  - **90-Day Attendance Heatmap** (GitHub-style):
    - Color intensity based on study minutes
    - Hover tooltips with date and minutes
  - **Vocabulary Statistics**:
    - Mastered words (Green progress bar)
    - Learning words (Yellow progress bar)
    - Weak words (Red progress bar)
  - **Weak Words List** with "Review Now" action
  - Quick stats cards (total minutes, streak, accuracy)
- **Settings Page** ✨:
  - **Account Management**: Email, password change
  - **General Settings**: Background music, sound effects, notifications toggles
  - **Security & Parent Gate**: 4-digit PIN configuration
  - **Subscription Display**: Plan type and renewal date
  - **Danger Zone**: Export data, delete account

### Kids Zone

**Map Screen (Treasure Map Interface)**

- Island/adventure themed background
- Lesson nodes with three states:
  - ✅ Completed (with flag and stars)
  - 🎯 Available (bouncing animation)
  - 🔒 Locked
- Progress tracking with avatar and XP bar
- Parent Gate exit protection (simple math question)

**Game Session**

- **Flashcard Mode**:
  - Large animated cards with front/back flip
  - Emoji on front, word on back
  - Text-to-speech audio playback
- **Quiz Mode**:
  - 2x2 grid of emoji options
  - Audio question "Where is the [word]?"
  - Immediate feedback with animations:
    - ✅ Correct: Confetti explosion, scale up animation
    - ❌ Wrong: Shake effect, highlight correct answer
- **Progress Tracking**: Visual progress dots at top

**Victory Screen**

- Animated treasure chest drop
- Score display with percentage
- Rewards showcase:
  - XP gained
  - Stars earned
  - Streak counter
- Animated confetti background
- Continue or Back to Map buttons

## 📁 Project Structure

```
learnwithkids-v2/
├── app/
│   ├── login/page.tsx                 # Login page
│   ├── select-profile/page.tsx        # Learner selection
│   ├── parent/
│   │   ├── dashboard/page.tsx         # Parent dashboard home
│   │   ├── library/page.tsx           # Vocabulary library
│   │   ├── library-enhanced/page.tsx  # ✨ Custom lesson creation (3-step wizard)
│   │   ├── kids/page.tsx              # ✨ Child profile management (CRUD)
│   │   ├── reports/page.tsx           # ✨ Progress analytics & heatmap
│   │   └── settings/page.tsx          # ✨ Account, audio, parent gate PIN
│   ├── kids/
│   │   ├── map/page.tsx               # Treasure map interface
│   │   ├── game/[id]/page.tsx         # Game session
│   │   └── victory/page.tsx           # Victory celebration
│   ├── globals.css                    # Global styles & design tokens
│   ├── layout.tsx                     # Root layout
│   └── page.tsx                       # Home (redirects to login)
├── components/
│   └── parent-layout.tsx              # Parent dashboard layout
├── lib/
│   └── utils.ts                       # Utility functions
└── public/                            # Static assets
```

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **Charts**: Recharts
- **UI Utilities**: clsx, tailwind-merge

## 📦 Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## 🎮 User Flows

### Flow 1: Parent Access

1. Visit homepage → Auto redirect to `/login`
2. Enter credentials → Login
3. Select child profile → Navigate to parent dashboard
4. View statistics, manage lessons, check reports
5. Click "START LEARNING NOW" → Enter Kids Zone

### Flow 2: Kids Learning Journey

1. Start from Map Screen (`/kids/map`)
2. Click available lesson node
3. **Phase 1**: Flashcard mode (learn new words)
4. **Phase 2**: Quiz mode (test knowledge)
5. Complete lesson → Victory screen with rewards
6. Return to map with lesson marked as completed

### Flow 3: Parent Management

1. Navigate to Library page
2. Search or filter vocabulary sets
3. Toggle assignment to specific children
4. View progress in Reports section

### Flow 4: Child Management ✨

1. Navigate to "My Kids" page
2. Click "Add New Child"
3. Fill in name, select year of birth, choose avatar from 20 emojis
4. Select voice preference (Male/Female)
5. Child profile created with level 1
6. Edit or delete profiles as needed

### Flow 5: Custom Lesson Creation ✨

1. Navigate to "Lesson Library"
2. Click "Create Custom Lesson" (green button)
3. **Step 1**: Enter lesson name, description, choose icon and category
4. **Step 2**: Add words one by one:
   - English word + Vietnamese translation
   - Choose image type (Emoji / Upload Photo / Search Unsplash)
   - Choose audio type (Text-to-Speech / Record Voice)
5. **Step 3**: Review lesson preview with all words
6. Save lesson → Appears in library with "CUSTOM" badge
7. Toggle to assign to children

### Flow 6: View Progress Reports ✨

1. Navigate to "Reports" page
2. Select child from dropdown
3. Choose time filter (Today / This Week / This Month)
4. View 90-day attendance heatmap
5. Check vocabulary statistics (mastered/learning/weak)
6. Review weak words list
7. Click "Review Now" to create practice session

### Flow 7: Configure Settings ✨

1. Navigate to "Settings" page
2. Update email or change password
3. Toggle audio settings (music, sound effects, notifications)
4. Configure Parent Gate PIN (4 digits):
   - Click "Change PIN"
   - Enter new 4-digit number
   - Save and confirm
5. Manage subscription or export data
6. Identify difficult words for practice

## 🎨 Key UI Components

### Parent Zone Components

- `ParentLayout` - Sidebar + Top Bar wrapper
- Statistics Cards - Metric displays with icons
- Bar Chart - Weekly activity visualization (Recharts)
- Vocabulary Card - Grid item with assignment toggles
- Breadcrumb Navigation - Current location indicator
- **Child Form Modal** ✨ - Add/Edit child profiles with avatar picker
- **Attendance Heatmap** ✨ - 90-day GitHub-style activity grid
- **Toggle Switches** ✨ - Animated ON/OFF controls for settings
- **PIN Input** ✨ - 4-digit security configuration
- **Lesson Creator Modal** ✨ - 3-step wizard for custom lessons
- **Progress Bars** ✨ - Color-coded vocabulary statistics

### Kids Zone Components

- `FlashcardMode` - Animated flip cards
- `QuizMode` - Interactive quiz with options
- Lesson Node - Map location markers
- Progress Bar - Visual completion tracking
- Victory Modal - Celebration screen with confetti

## 🔐 Parent Gate

The Kids Zone includes a Parent Gate security feature:

- Prevents children from accidentally exiting
- Simple math problem (e.g., "2 + 3 = ?")
- Only correct answer allows exit

## 📊 Data Models

### Learner Profile

```typescript
{
  id: string;
  name: string;
  avatar: string(emoji);
  level: number;
  xp: number;
  stars: number;
}
```

### Vocabulary Set

```typescript
{
  id: string
  name: string
  description: string
  wordCount: number
  image: string (emoji)
  category: string
  assignedTo: string[] (learner IDs)
}
```

### Word

```typescript
{
  id: string;
  word: string;
  image: string(emoji);
  audio: string;
}
```

## 🎯 Future Enhancements

- [ ] Backend API integration
- [ ] User authentication with JWT
- [ ] Database for storing progress
- [ ] More vocabulary sets
- [ ] Sound effects and background music
- [ ] Custom avatar creation
- [ ] Multiplayer challenges
- [ ] Parent notifications
- [ ] Export progress reports (PDF)
- [ ] Multi-language support

## 📱 Responsive Design

The application is fully responsive:

- **Desktop**: Full sidebar navigation, multi-column layouts
- **Tablet**: Collapsible sidebar, responsive grids
- **Mobile**: Bottom navigation, stacked layouts

## 🌟 Animations & Interactions

- **Framer Motion** for smooth transitions
- Hover effects on interactive elements
- Page transition animations
- Confetti celebrations
- Bounce animations for available lessons
- Scale effects on correct answers
- Shake effects on wrong answers

## 📝 License

This is a demonstration project for educational purposes.

---

**Built with ❤️ for young learners and their parents**
