# 🎮 Tanner's Game Collection

A comprehensive collection of web-based games including action games, parkour challenges, strategy games, arcade classics, creative tools, and communication apps. All games run locally in your browser with a beautiful unified menu interface!

## 🎮 Features

### Core Gameplay
- **3D Parkour Mechanics**: Jump, sprint, slide, and navigate through complex environments
- **Physics-Based Movement**: Realistic physics with gravity, momentum, and collision detection
- **Multiple Levels**: 3 progressively challenging levels with unique obstacles and layouts
- **Checkpoint System**: Collect checkpoints to progress through each level
- **Time Tracking**: Complete levels as fast as possible to achieve the best times

### Visual Features
- **Beautiful 3D Graphics**: Modern Three.js rendering with shadows and lighting
- **Dynamic Environments**: Each level features unique platform layouts and obstacles
- **Visual Effects**: Glowing checkpoints, animated objects, and smooth camera movement
- **Responsive Design**: Works on different screen sizes and devices

### User Interface
- **Modern UI**: Clean, intuitive interface with smooth transitions
- **Level Selection**: Choose from 3 different difficulty levels
- **Pause System**: Pause and resume gameplay at any time
- **Progress Tracking**: Real-time display of level progress, time, and checkpoints
- **Completion Stats**: View your performance after completing each level

## 🎯 How to Play

### Controls
- **WASD / Arrow Keys**: Move the player character
- **SPACE**: Jump (when on ground)
- **SHIFT**: Sprint for increased speed
- **CTRL**: Slide (visual effect)
- **MOUSE**: Look around (camera control)
- **ESCAPE**: Pause/Resume game

### Objective
1. **Start**: Begin at the starting platform in each level
2. **Navigate**: Use parkour moves to traverse platforms and avoid obstacles
3. **Collect Checkpoints**: Touch the glowing blue spheres to collect checkpoints
4. **Reach Finish**: Navigate to the golden finish platform to complete the level
5. **Complete All Levels**: Progress through all 3 levels to master the game

### Level Progression
- **Level 1 - Beginner Parkour**: Learn basic movement and jumping mechanics
- **Level 2 - Advanced Moves**: Master wall-running and complex platform navigation
- **Level 3 - Expert Challenge**: Ultimate test of parkour skills with difficult obstacles

## 🚀 Getting Started

### Prerequisites
- Modern web browser with WebGL support
- No additional software installation required

### Running the Game Collection
1. **Windows:** Double-click `start-games.bat` or `start-games.ps1`
2. **Manual:** Navigate to the folder and run `node game-server.js`
3. Your browser will automatically open to the game menu at http://localhost:3000
4. Click any game card to open that game in a new tab
5. Press Ctrl+C in the terminal to stop the server when done

### Browser Compatibility
- Chrome (recommended)
- Firefox
- Safari
- Edge

## 🛠️ Technical Details

### Technologies Used
- **Three.js**: 3D graphics rendering
- **Cannon.js**: Physics engine for realistic movement
- **HTML5/CSS3**: User interface and styling
- **JavaScript ES6+**: Game logic and mechanics

### Game Architecture
- **Modular Design**: Separate systems for physics, rendering, and UI
- **State Management**: Centralized game state for consistent behavior
- **Event-Driven**: Responsive input handling and UI interactions
- **Performance Optimized**: Efficient rendering and physics calculations

### Physics System
- **Realistic Gravity**: Natural falling and jumping mechanics
- **Collision Detection**: Accurate platform and obstacle interactions
- **Momentum Conservation**: Smooth movement with proper physics
- **Ground Detection**: Reliable jumping and landing mechanics

## 🎨 Customization

### Adding New Levels
To add a new level, modify the `levels` object in `game.js`:

```javascript
4: {
    name: "Custom Level",
    description: "Your custom level description",
    platforms: [
        // Platform definitions
    ],
    obstacles: [
        // Obstacle definitions
    ],
    checkpoints: [
        // Checkpoint positions
    ],
    startPosition: { x: 0, y: 2, z: 0 },
    finishPosition: { x: 100, y: 10, z: 0 }
}
```

### Modifying Game Mechanics
- **Movement Speed**: Adjust `speed` and `jumpForce` variables in `updatePlayerMovement()`
- **Physics**: Modify gravity and physics parameters in `setupPhysics()`
- **Visual Effects**: Customize materials, colors, and lighting in the creation functions

## 🏆 Tips for Success

1. **Master the Basics**: Practice basic movement and jumping in Level 1
2. **Use Momentum**: Build up speed for longer jumps
3. **Plan Your Route**: Look ahead to plan your path through obstacles
4. **Collect All Checkpoints**: Don't miss any checkpoints - they're required to complete levels
5. **Practice Timing**: Perfect your jump timing for difficult platform gaps
6. **Use Sprint Wisely**: Sprint for speed but be careful on narrow platforms

## 🐛 Troubleshooting

### Common Issues
- **Game not loading**: Ensure you're using a modern browser with WebGL support
- **Poor performance**: Close other browser tabs and applications
- **Controls not responding**: Make sure the game window is focused
- **Visual glitches**: Try refreshing the page or clearing browser cache

### Performance Optimization
- The game automatically adjusts to your device's capabilities
- Lower-end devices may experience reduced frame rates but should remain playable
- Disable browser extensions if experiencing performance issues

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Feel free to contribute to this project by:
- Adding new levels
- Improving game mechanics
- Enhancing visual effects
- Optimizing performance
- Adding new features

---

**Enjoy your parkour adventure!** 🏃‍♂️💨 