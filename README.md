# Neon Star Shooter - Leaderboard Edition

A fast-paced arcade space shooter game built with vanilla HTML5 Canvas and JavaScript. Featuring a dynamic leaderboard system, multiple powerups, and progressive difficulty scaling.

## 🎮 Features

- **Real-time Gameplay**: Smooth canvas-based rendering
- **Leaderboard System**: Shared online top 10, stored in Supabase; every finished game shows your rank
- **Powerups**: 
  - Shield (S) - Absorbs one hit
  - Rapid Fire (R) - Faster shooting rate
  - Multi-Shot (M) - Additional diagonal bullets
  - Extra Drone (D) - Additional autonomous shooting drone
- **Progressive Difficulty**: Game difficulty scales with your score
- **Visual Effects**: Particle explosions, neon aesthetics
- **Dynamic Enemies**: Enemies with varied HP and spawn rates
- **High Score Detection**: Automatic name entry for new high scores

- **Waves and Upgrades**: pick 1 of 3 upgrades after each 30 second wave
- **Boss Fights**: every 4th wave, with a fan attack and aimed bursts
- **Enemy Types**: zigzaggers, shooters, splitters and kamikazes join as you advance
- **Combo Multiplier**: up to x5; getting hit or letting an enemy escape resets it
- **Bomb**: charges from kills and clears the screen
- **Sound, Screen Shake and Share**: synthesised sound with mute, and a copy-your-rank button

## 🕹️ Controls

| Action | Input |
|--------|-------|
| Move Left | A or ← Arrow |
| Move Right | D or → Arrow |
| Move Up | W or ↑ Arrow |
| Move Down | S or ↓ Arrow |
| Shoot | Hold Spacebar |
| Pause / Resume | P or Esc |
| Bomb | B, or the BOMB button |
| Mute | M |
| Pick an upgrade | 1, 2, 3 or click |
| Touch screens | Drag anywhere in the play area to move; you fire while touching. BOMB is bottom right |
| Start / Restart | Spacebar or the on-screen button |

## 🚀 Getting Started

Simply open `index.html` in your web browser. No dependencies or installations required!

```bash
# Clone the repository
git clone https://github.com/SyedMsidsm/BuildWithAi02.git

# Navigate to the folder
cd BuildWithAi02

# Open in browser
start index.html  # Windows
open index.html   # macOS
xdg-open index.html  # Linux
```

## 📊 Gameplay Tips

- Defeat enemies to collect powerups
- Use the drone powerups strategically for additional firepower
- Shield powerups are valuable - save them for dangerous situations
- Tougher enemies are worth more points; powerup pickups grant 20

## 💾 Data Storage

High scores are stored in a shared Supabase table. If it cannot be reached, the game still plays; the leaderboard shows as offline and a failed save can be retried.

Database changes are listed in `supabase.sql`.

## 🧪 Tests

```bash
node test.cjs
```

## 🎨 Customization

Edit the `<style>` section in `index.html` to customize:
- Colors and neon effects
- Canvas dimensions
- Layout and UI styling
- Game speed and difficulty

## 📝 License

This project is open source and available for educational purposes.

## 👨‍💻 Built With

- HTML5 Canvas API
- Vanilla JavaScript
- CSS3

---

Enjoy the game! 🚀
