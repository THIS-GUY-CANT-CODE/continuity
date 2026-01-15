# CONTINUITY

A bureaucratic horror game where every correct action brings you closer to removal.

## Quick Start

1. Open `index.html` in your browser
2. Click "BEGIN"
3. Read documents, cross-reference them, make decisions
4. Try to complete your degree before the system catches up

## Controls

- **Click** on a document to read it
- **Drag** documents between Mailbox, Folder, and Desk
- **Place two documents on the desk** to cross-reference them
- **Click action buttons** in documents to Confirm, Defer, or Appeal

## Game Mechanics

### Documents
- New documents arrive in your **Mailbox** each cycle
- Pick them up to your **Folder** (max 6)
- Place on **Desk** to compare with other documents
- Some documents require action (marked with !)

### Time
- Each cycle has 100 time units
- Reading documents costs time (3)
- Taking actions costs time (5-15)
- When time runs out, cycle ends automatically

### Money
- Start with 200 units
- Earn 50/cycle from work (100 in summer)
- Pay 25/cycle for living costs
- Appeals cost 30 units
- Renewals cost 40 units

### Academic Progress
- Starts at 0%
- Increases each cycle
- Reach 100% to "complete" your degree
- (It won't save you)

### The Trap
- Every action increases hidden "drift"
- Drift accumulates from: referencing documents, taking actions, appealing, ignoring mail
- When drift exceeds threshold, you are "locked"
- 2 cycles after lock = removal
- **There is no way to avoid removal**

## File Structure

```
continuity/
├── index.html      # Main HTML structure
├── css/
│   └── styles.css  # All styling
├── js/
│   ├── engine.js   # Core game logic (no UI)
│   ├── documents.js # All 52 document definitions
│   ├── story.js    # Cycle-by-cycle story progression
│   ├── desk.js     # Desk interactions, drag-drop
│   └── main.js     # Game initialization, flow control
└── README.md       # This file
```

## Editing the Game

### Change Time Costs
Open `js/engine.js`, find the `constants` section:
```javascript
constants: {
    TIME_READ_DOCUMENT: 3,    // Change this
    TIME_CONFIRM: 5,          // Or this
    // etc.
}
```

### Change Document Content
Open `js/documents.js`, find the document template:
```javascript
A01: {
    title: 'ENROLLMENT CONFIRMATION',
    fields: {
        'Name': 'YOUR NAME',  // Change this
    }
}
```

### Change Story Progression
Open `js/story.js`, find the cycle:
```javascript
1: {
    name: 'Arrival',
    documents: ['A01', 'A02', 'B01', 'C01', 'E01'],  // Change which docs arrive
}
```

### Change Visuals
Open `css/styles.css`, find the variable you want:
```css
:root {
    --paper-bg: #f4f1e8;  // Change paper color
    --ink-black: #1a1815;  // Change text color
}
```

## Hosting on GitHub Pages

1. Create a GitHub repository
2. Upload all files
3. Go to Settings → Pages
4. Select "main" branch
5. Your game is live at `yourusername.github.io/continuity`

## Next Steps (For Development)

### Phase 2: Add World/Walking
- Add room scenes (Home, Processing, Archive, University)
- Add character movement
- Connect desk to rooms

### Phase 3: Port to Godot
- Convert engine.js to GDScript
- Create proper scenes
- Add pixel art assets

## Credits

Concept & Design: You
Engine & Implementation: Claude (Anthropic)
Inspired by: Papers, Please (Lucas Pope)

## License

Do whatever you want with this. It's your game.
