# How to Set Up GitHub for CONTINUITY

## Step 1: Create a GitHub Account

1. Go to **https://github.com**
2. Click **"Sign up"** (top right)
3. Enter your email
4. Create a password
5. Choose a username
6. Complete verification
7. Done! You have a GitHub account.

## Step 2: Create a Repository

1. Log into GitHub
2. Click the **"+"** icon (top right) → **"New repository"**
3. Fill in:
   - Repository name: `continuity`
   - Description: `A bureaucratic horror game`
   - Select: **Public**
   - Check: **Add a README file** (optional, we have our own)
4. Click **"Create repository"**

## Step 3: Upload the Game Files

### Option A: Drag and Drop (Easiest)

1. On your repository page, click **"uploading an existing file"** or **"Add file"** → **"Upload files"**
2. Drag the entire `continuity` folder contents into the browser
3. Wait for upload
4. Click **"Commit changes"**
5. Done!

### Option B: GitHub Desktop (Better for ongoing work)

1. Download **GitHub Desktop** from https://desktop.github.com
2. Install and sign in with your GitHub account
3. Clone your repository:
   - File → Clone Repository
   - Select your `continuity` repo
   - Choose where to save it
4. Copy the game files into that folder
5. In GitHub Desktop:
   - You'll see all the new files listed
   - Type a message: "Initial game files"
   - Click **"Commit to main"**
   - Click **"Push origin"**
6. Done!

## Step 4: Enable GitHub Pages (Free Hosting)

1. Go to your repository on GitHub
2. Click **"Settings"** (tab at top)
3. Scroll down to **"Pages"** (left sidebar)
4. Under "Source", select **"main"** branch
5. Click **"Save"**
6. Wait 1-2 minutes
7. Your game is now live at: `https://YOUR-USERNAME.github.io/continuity`

## Step 5: Play and Share!

- Open your GitHub Pages URL in any browser
- Share the link with anyone
- They can play immediately

## Updating the Game

### If using Drag and Drop:
1. Go to the file you want to change
2. Click the pencil icon (edit)
3. Make changes
4. Click "Commit changes"

### If using GitHub Desktop:
1. Edit files in your local folder
2. Open GitHub Desktop
3. See your changes listed
4. Type a commit message
5. Click "Commit to main"
6. Click "Push origin"

## Getting Help

If you need to share your code with me for debugging:

1. Go to the file on GitHub
2. Click "Raw" 
3. Copy the URL
4. Paste it in our chat

Or:

1. Select all the code in the file
2. Copy it
3. Paste it in our chat

## Troubleshooting

### "Page not found" on GitHub Pages
- Wait 2-3 minutes, GitHub needs time to build
- Make sure `index.html` is in the root of your repository (not in a subfolder)

### Files not showing up
- Make sure you clicked "Commit changes" after uploading
- If using Desktop, make sure you clicked "Push origin"

### Game not working
- Open browser developer tools (F12)
- Look at the Console tab for errors
- Share the error message with me

---

You're all set! Once this is on GitHub, we can iterate together:
- You test and find bugs
- You tell me what's wrong
- I give you the fix
- You update the file on GitHub
- Repeat
