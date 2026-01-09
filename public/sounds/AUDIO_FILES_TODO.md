# Audio Files TODO

## Current Status

The audio files (success.mp3, oops.mp3, reminder.mp3) are currently **empty placeholders** (0 bytes).
This causes the browser error: **416 Range Not Satisfiable**

## Required Audio Files

### 1. success.mp3

- **Purpose**: Play when child answers correctly
- **Duration**: 1-2 seconds
- **Style**: Happy, upbeat sound (bells, chimes, positive jingle)
- **Volume**: Should be cheerful but not startling

### 2. oops.mp3

- **Purpose**: Play when child answers incorrectly
- **Duration**: 0.5-1 second
- **Style**: Gentle, encouraging sound (soft boop, mellow tone)
- **Volume**: Soft and non-threatening

### 3. reminder.mp3

- **Purpose**: Play when child is idle for 12 seconds
- **Duration**: 1-2 seconds
- **Style**: Attention-getting but friendly (soft bell, gentle notification)
- **Volume**: Moderate, enough to get attention

## Where to Download Free Audio Files

### Option 1: Freesound.org (Best Quality)

1. Visit: https://freesound.org/
2. Search for: "success sound", "wrong answer", "notification bell"
3. Filter by: Creative Commons 0 license (no attribution required)
4. Download and rename files

**Recommended sounds:**

- Success: Search "success game sound" or "level complete"
- Oops: Search "wrong answer gentle" or "soft error"
- Reminder: Search "notification bell soft" or "gentle ding"

### Option 2: Mixkit.co (No Attribution Required)

1. Visit: https://mixkit.co/free-sound-effects/
2. Categories:
   - Success: "Alerts and Notifications" or "Game Sounds"
   - Oops: "User Interface" > "Error sounds"
   - Reminder: "Notifications"

**Direct links:**

- Success sounds: https://mixkit.co/free-sound-effects/success/
- UI sounds: https://mixkit.co/free-sound-effects/ui/
- Notification: https://mixkit.co/free-sound-effects/notification/

### Option 3: ZapSplat.com (Free with Account)

1. Visit: https://www.zapsplat.com/
2. Create free account
3. Search and download

### Option 4: Quick AI Generation

Use AI tools to generate custom sounds:

- ElevenLabs Sound Effects (https://elevenlabs.io/sound-effects)
- Mubert AI (https://mubert.com/)

## Installation Steps

1. Download your chosen audio files
2. Rename them to match:
   - `success.mp3`
   - `oops.mp3`
   - `reminder.mp3`
3. Replace the empty files in `/public/sounds/`
4. Test in browser - errors should disappear

## Technical Specifications

- **Format**: MP3 (preferred for browser compatibility)
- **Sample Rate**: 44.1 kHz or 48 kHz
- **Bit Rate**: 128-192 kbps (keeps file size small)
- **Channels**: Mono or Stereo
- **Target File Size**: < 50 KB each

## Testing After Installation

1. Start dev server: `npm run dev`
2. Navigate to a lesson
3. Answer questions to trigger sounds:
   - Correct answer → success.mp3
   - Wrong answer → oops.mp3
   - Wait 12 seconds → reminder.mp3
4. Check browser console - no more "416 Range Not Satisfiable" errors

## Alternative: Use Web Speech Synthesis

If you want to skip downloading audio files temporarily, you can modify the code to use the browser's built-in speech synthesis instead. The code already has a fallback mechanism, so the app will work (just silently) until real audio files are added.
