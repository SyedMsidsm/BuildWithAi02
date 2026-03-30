# Neon Star Shooter - Leaderboard Edition

A fast-paced arcade space shooter game built with vanilla HTML5 Canvas and JavaScript. Featuring a dynamic leaderboard system, multiple powerups, and progressive difficulty scaling.

## 🎮 Features

- **Real-time Gameplay**: Smooth canvas-based rendering
- **Leaderboard System**: Local storage-based scoring with top 5 pilots
- **Powerups**: 
  - Shield (S) - Absorbs one hit
  - Rapid Fire (R) - Faster shooting rate
  - Multi-Shot (M) - Additional diagonal bullets
  - Extra Drone (D) - Additional autonomous shooting drone
- **Progressive Difficulty**: Game difficulty scales with your score
- **Visual Effects**: Particle explosions, neon aesthetics
- **Dynamic Enemies**: Enemies with varied HP and spawn rates
- **High Score Detection**: Automatic name entry for new high scores

## 🕹️ Controls

| Action | Input |
|--------|-------|
| Move Left | A or ← Arrow |
| Move Right | D or → Arrow |
| Move Up | W or ↑ Arrow |
| Move Down | S or ↓ Arrow |
| Shoot | Hold Spacebar |
| Restart Game | Spacebar (when game over) |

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
- Build your score multiplier by maintaining a high kill rate
- Use the drone powerups strategically for additional firepower
- Shield powerups are valuable - save them for dangerous situations
- Each enemy destroyed grants 15 points, powerup pickups grant 20 points

## 💾 Data Storage

High scores are stored locally in your browser's `localStorage`. They persist across sessions but will be lost if browser data is cleared.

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
