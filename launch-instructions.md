# Launch Instructions

## Prerequisites

Before you begin, ensure you have the following installed on your system:
- **Node.js** (version 14.0 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- **Git** - [Download here](https://git-scm.com/)

## Installation Steps

### 1. Clone the Repository

```bash
git clone https://github.com/[your-username]/election-analytics-viz.git
cd election-analytics-viz
```

### 2. Install Dependencies

Using npm:
```bash
npm install
```

Or using yarn:
```bash
yarn install
```

This will install all required packages including:
- React and React Scripts
- Three.js for 3D visualizations
- Recharts for 2D charts
- Tailwind CSS for styling
- Other necessary dependencies

### 3. Start the Development Server

Using npm:
```bash
npm start
```

Or using yarn:
```bash
yarn start
```

The application will automatically open in your default browser at `http://localhost:3000`.

## Project Structure

```
election-analytics-viz/
├── node_modules/
├── public/
│   ├── index.html
│   └── ...
├── src/
│   ├── App.js              # Main application component
│   ├── App.css             # App-specific styles
│   ├── ElectionAnalyticsViz.js  # Main visualization component
│   ├── index.js            # Application entry point
│   ├── index.css           # Global styles with Tailwind
│   └── ...
├── .gitignore
├── package.json
├── tailwind.config.js      # Tailwind CSS configuration
├── postcss.config.js       # PostCSS configuration
├── README.md
└── Launch_instructions.md
```

## Available Scripts

### `npm start` or `yarn start`
Runs the app in development mode. The page will reload when you make changes.

### `npm test` or `yarn test`
Launches the test runner in interactive watch mode.

### `npm run build` or `yarn build`
Builds the app for production to the `build` folder. The build is minified and optimized for best performance.

### `npm run eject` or `yarn eject`
**Note: this is a one-way operation. Once you eject, you can't go back!**

## Features

Once the application is running, you'll see:

1. **3D Scatter Plot**: Interactive 3D visualization showing:
   - Sentiment on X-axis
   - Engagement on Y-axis  
   - Credibility on Z-axis
   - Party affiliation by color
   - Emotional intensity by sphere size

2. **Time Series**: Line charts showing metrics over time with normalized scales

3. **Topic Analysis**: Bar charts displaying topic distribution and engagement

4. **Advanced Time Series**: Enhanced time series with hover details and actual values

5. **Emotion Radar**: Radar chart showing emotional landscape

## Controls

- **View Switching**: Click the buttons at the top to switch between visualization modes
- **Timeline**: Use the slider or Play/Pause button to animate through time periods
- **3D Navigation**: The 3D view auto-rotates; move your mouse to control the camera angle

## Troubleshooting

### Common Issues

1. **Port 3000 is already in use**
   ```bash
   # Kill the process using port 3000 or use a different port:
   PORT=3001 npm start
   ```

2. **Module not found errors**
   ```bash
   # Clear cache and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **Tailwind CSS styles not applying**
   - Ensure `tailwind.config.js` and `postcss.config.js` are in the root directory
   - Restart the development server

4. **Three.js rendering issues**
   - Check browser console for WebGL errors
   - Ensure your browser supports WebGL
   - Try updating your graphics drivers

### Browser Compatibility

This application works best in modern browsers:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Deployment

To deploy the application:

1. Build the project:
   ```bash
   npm run build
   ```

2. The `build` folder contains the static files ready for deployment

3. Deploy to your preferred hosting service:
   - **Vercel**: `npx vercel`
   - **Netlify**: Drag and drop the `build` folder
   - **GitHub Pages**: Follow [this guide](https://create-react-app.dev/docs/deployment/#github-pages)

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Support

If you encounter any issues:
1. Check the browser console for error messages
2. Ensure all dependencies are properly installed
3. Try clearing your browser cache
4. Open an issue on GitHub with detailed error descriptions