import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const ElectionAnalyticsViz = () => {
  const [activeView, setActiveView] = useState('3d-scatter');
  const [timeIndex, setTimeIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const frameRef = useRef(null);

  // Generate sample data representing analyzed tweets
  const generateSampleData = () => {
    const politicians = ['Politician A', 'Politician B', 'Politician C', 'Politician D'];
    const parties = ['Democrat', 'Republican', 'Independent', 'Democrat'];
    const topics = ['Healthcare', 'Economy', 'Climate', 'Immigration', 'Education'];
    
    const data = [];
    for (let t = 0; t < 10; t++) { // 10 time periods
      const timeData = [];
      for (let i = 0; i < 50; i++) {
        const party = parties[Math.floor(Math.random() * parties.length)];
        timeData.push({
          id: `tweet-${t}-${i}`,
          politician: politicians[Math.floor(Math.random() * politicians.length)],
          party: party,
          sentiment: Math.random() * 2 - 1, // -1 to 1
          engagement: Math.random() * 100,
          credibility: Math.random() * 0.3 + 0.7, // 0.7 to 1
          emotionalIntensity: Math.random(),
          topic: topics[Math.floor(Math.random() * topics.length)],
          viralityScore: Math.random() * 100,
          controversyIndex: Math.random(),
          timestamp: t,
          // Additional metrics
          anger: Math.random() * 0.6,
          fear: Math.random() * 0.4,
          joy: Math.random() * 0.8,
          trust: Math.random() * 0.9,
        });
      }
      data.push(timeData);
    }
    return data;
  };

  const [data] = useState(generateSampleData());

  // 3D Visualization Setup
  useEffect(() => {
    if (activeView !== '3d-scatter' || !mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0a);
    scene.fog = new THREE.Fog(0x0a0a0a, 100, 300);
    sceneRef.current = scene;

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      75,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(150, 150, 150);
    camera.lookAt(0, 0, 0);

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.4);
    directionalLight.position.set(50, 50, 50);
    scene.add(directionalLight);

    // Create axes
    const createAxis = (color, start, end) => {
      const geometry = new THREE.BufferGeometry().setFromPoints([start, end]);
      const material = new THREE.LineBasicMaterial({ color });
      return new THREE.Line(geometry, material);
    };

    scene.add(createAxis(0xff0000, new THREE.Vector3(-100, 0, 0), new THREE.Vector3(100, 0, 0))); // X - Sentiment
    scene.add(createAxis(0x00ff00, new THREE.Vector3(0, -100, 0), new THREE.Vector3(0, 100, 0))); // Y - Engagement
    scene.add(createAxis(0x0000ff, new THREE.Vector3(0, 0, -100), new THREE.Vector3(0, 0, 100))); // Z - Credibility

    // Mouse controls
    let mouseX = 0, mouseY = 0;
    const handleMouseMove = (event) => {
      mouseX = (event.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Animation loop
    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
      
      // Rotate camera around center
      const time = Date.now() * 0.0005;
      camera.position.x = Math.cos(time + mouseX * 2) * 150;
      camera.position.z = Math.sin(time + mouseX * 2) * 150;
      camera.position.y = 150 + mouseY * 50;
      camera.lookAt(0, 0, 0);
      
      renderer.render(scene, camera);
    };
    animate();

    // Handle resize
    const handleResize = () => {
      if (!mountRef.current) return;
      camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [activeView]);

  // Update 3D points based on time
  useEffect(() => {
    if (activeView !== '3d-scatter' || !sceneRef.current) return;

    // Remove old points
    const pointsToRemove = [];
    sceneRef.current.traverse((child) => {
      if (child.userData.isDataPoint) {
        pointsToRemove.push(child);
      }
    });
    pointsToRemove.forEach(point => sceneRef.current.remove(point));

    // Add new points for current time
    const currentData = data[timeIndex];
    currentData.forEach((item) => {
      const geometry = new THREE.SphereGeometry(
        2 + item.emotionalIntensity * 3, // Size based on emotional intensity
        16,
        16
      );
      
      // Color based on party
      const color = item.party === 'Democrat' ? 0x0066ff : 
                   item.party === 'Republican' ? 0xff0000 : 0x00ff00;
      
      const material = new THREE.MeshPhongMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.2,
        transparent: true,
        opacity: 0.8
      });
      
      const sphere = new THREE.Mesh(geometry, material);
      sphere.position.x = item.sentiment * 80; // X: Sentiment
      sphere.position.y = item.engagement; // Y: Engagement
      sphere.position.z = (item.credibility - 0.85) * 400; // Z: Credibility (scaled)
      sphere.userData.isDataPoint = true;
      sphere.userData.data = item;
      
      sceneRef.current.add(sphere);
    });
  }, [timeIndex, data, activeView]);

  // Auto-play timeline
  useEffect(() => {
    if (!isPlaying) return;
    
    const interval = setInterval(() => {
      setTimeIndex((prev) => (prev + 1) % data.length);
    }, 1000);
    
    return () => clearInterval(interval);
  }, [isPlaying, data.length]);

  // Prepare data for 2D charts with normalization
  const prepareTimeSeriesData = () => {
    // First, calculate actual values and find min/max for each metric
    const rawData = data.map((timeData, index) => {
      const avgSentiment = timeData.reduce((sum, item) => sum + item.sentiment, 0) / timeData.length;
      const avgEngagement = timeData.reduce((sum, item) => sum + item.engagement, 0) / timeData.length;
      const avgCredibility = timeData.reduce((sum, item) => sum + item.credibility, 0) / timeData.length;
      const controversyScore = timeData.reduce((sum, item) => sum + item.controversyIndex, 0) / timeData.length;
      
      return {
        time: `T${index}`,
        timeIndex: index,
        actualSentiment: avgSentiment,
        actualEngagement: avgEngagement,
        actualCredibility: avgCredibility,
        actualControversy: controversyScore
      };
    });

    // Find min/max for normalization
    const ranges = {
      sentiment: { min: -1, max: 1 }, // Known range
      engagement: { 
        min: Math.min(...rawData.map(d => d.actualEngagement)),
        max: Math.max(...rawData.map(d => d.actualEngagement))
      },
      credibility: {
        min: Math.min(...rawData.map(d => d.actualCredibility)),
        max: Math.max(...rawData.map(d => d.actualCredibility))
      },
      controversy: { min: 0, max: 1 } // Known range
    };

    // Normalize all values to 0-100 scale
    return rawData.map(item => ({
      ...item,
      sentiment: ((item.actualSentiment - ranges.sentiment.min) / (ranges.sentiment.max - ranges.sentiment.min)) * 100,
      engagement: ((item.actualEngagement - ranges.engagement.min) / (ranges.engagement.max - ranges.engagement.min)) * 100,
      credibility: ((item.actualCredibility - ranges.credibility.min) / (ranges.credibility.max - ranges.credibility.min)) * 100,
      controversy: ((item.actualControversy - ranges.controversy.min) / (ranges.controversy.max - ranges.controversy.min)) * 100
    }));
  };

  const prepareTopicData = () => {
    const topicCounts = {};
    const currentData = data[timeIndex];
    
    currentData.forEach(item => {
      if (!topicCounts[item.topic]) {
        topicCounts[item.topic] = { count: 0, sentiment: 0, engagement: 0 };
      }
      topicCounts[item.topic].count++;
      topicCounts[item.topic].sentiment += item.sentiment;
      topicCounts[item.topic].engagement += item.engagement;
    });
    
    return Object.entries(topicCounts).map(([topic, stats]) => ({
      topic,
      count: stats.count,
      avgSentiment: stats.sentiment / stats.count,
      avgEngagement: stats.engagement / stats.count
    }));
  };

  const prepareEmotionRadarData = () => {
    const currentData = data[timeIndex];
    const emotions = { anger: 0, fear: 0, joy: 0, trust: 0 };
    
    currentData.forEach(item => {
      emotions.anger += item.anger;
      emotions.fear += item.fear;
      emotions.joy += item.joy;
      emotions.trust += item.trust;
    });
    
    return Object.entries(emotions).map(([emotion, value]) => ({
      emotion: emotion.charAt(0).toUpperCase() + emotion.slice(1),
      value: value / currentData.length * 100
    }));
  };

  return (
    <div className="w-full h-screen bg-gray-900 text-white p-4">
      <div className="max-w-7xl mx-auto h-full flex flex-col">
        {/* Header */}
        <div className="mb-4">
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            Election Analytics Visualization Framework
          </h1>
          <p className="text-gray-400">Multi-dimensional analysis of political Twitter data</p>
        </div>

        {/* Controls */}
        <div className="mb-4 flex flex-wrap gap-4 items-center">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveView('3d-scatter')}
              className={`px-4 py-2 rounded transition-all ${
                activeView === '3d-scatter' 
                  ? 'bg-blue-600 shadow-lg shadow-blue-600/50' 
                  : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              3D Scatter
            </button>
            <button
              onClick={() => setActiveView('time-series')}
              className={`px-4 py-2 rounded transition-all ${
                activeView === 'time-series' 
                  ? 'bg-blue-600 shadow-lg shadow-blue-600/50' 
                  : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              Time Series
            </button>
            <button
              onClick={() => setActiveView('topic-analysis')}
              className={`px-4 py-2 rounded transition-all ${
                activeView === 'topic-analysis' 
                  ? 'bg-blue-600 shadow-lg shadow-blue-600/50' 
                  : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              Topic Analysis
            </button>
            <button
              onClick={() => setActiveView('advanced-time')}
              className={`px-4 py-2 rounded transition-all ${
                activeView === 'advanced-time' 
                  ? 'bg-blue-600 shadow-lg shadow-blue-600/50' 
                  : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              Advanced Time Series
            </button>
            <button
              onClick={() => setActiveView('emotion-radar')}
              className={`px-4 py-2 rounded transition-all ${
                activeView === 'emotion-radar' 
                  ? 'bg-blue-600 shadow-lg shadow-blue-600/50' 
                  : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              Emotion Radar
            </button>
          </div>

          {/* Timeline Controls */}
          <div className="flex-1 flex items-center gap-4">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="px-4 py-2 bg-purple-600 rounded hover:bg-purple-700 transition-colors"
            >
              {isPlaying ? 'Pause' : 'Play'} Timeline
            </button>
            <div className="flex-1 max-w-xs">
              <input
                type="range"
                min="0"
                max={data.length - 1}
                value={timeIndex}
                onChange={(e) => setTimeIndex(parseInt(e.target.value))}
                className="w-full"
              />
              <div className="text-sm text-gray-400 mt-1">Time Period: {timeIndex + 1} / {data.length}</div>
            </div>
          </div>
        </div>

        {/* Visualization Area */}
        <div className="flex-1 bg-gray-800 rounded-lg overflow-hidden">
          {activeView === '3d-scatter' && (
            <div className="relative w-full h-full">
              <div ref={mountRef} className="w-full h-full" />
              <div className="absolute bottom-4 left-4 bg-gray-900/80 p-4 rounded">
                <div className="text-sm space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded"></div>
                    <span>Republican</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded"></div>
                    <span>Democrat</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded"></div>
                    <span>Independent</span>
                  </div>
                </div>
                <div className="mt-4 text-xs text-gray-400">
                  <div>X-axis: Sentiment (-1 to 1)</div>
                  <div>Y-axis: Engagement (0-100)</div>
                  <div>Z-axis: Credibility Score</div>
                  <div>Size: Emotional Intensity</div>
                </div>
              </div>
            </div>
          )}

          {activeView === 'time-series' && (
            <div className="p-6 h-full">
              <h3 className="text-xl font-semibold mb-2">Metrics Over Time (Normalized Scale)</h3>
              <p className="text-sm text-gray-400 mb-4">All metrics normalized to 0-100 scale. Hover to see actual values.</p>
              <ResponsiveContainer width="100%" height="85%">
                <LineChart 
                  data={prepareTimeSeriesData()}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="time" stroke="#9CA3AF" />
                  <YAxis 
                    stroke="#9CA3AF" 
                    domain={[0, 100]}
                    ticks={[0, 25, 50, 75, 100]}
                    label={{ value: 'Normalized Scale (%)', angle: -90, position: 'insideLeft', style: { fill: '#9CA3AF' } }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1F2937', 
                      border: '1px solid #374151',
                      borderRadius: '8px',
                      padding: '12px'
                    }}
                    labelStyle={{ color: '#9CA3AF', marginBottom: '8px' }}
                    formatter={(value, name) => {
                      const point = prepareTimeSeriesData().find(d => Math.abs(d[name] - value) < 0.1);
                      if (!point) return [value.toFixed(1) + '%', name];
                      
                      const actualValues = {
                        sentiment: point.actualSentiment.toFixed(3),
                        engagement: point.actualEngagement.toFixed(1),
                        credibility: (point.actualCredibility * 100).toFixed(1) + '%',
                        controversy: point.actualControversy.toFixed(3)
                      };
                      
                      return [
                        <div key={name}>
                          <div className="font-semibold">{value.toFixed(1)}%</div>
                          <div className="text-xs text-gray-400">Actual: {actualValues[name]}</div>
                        </div>,
                        name.charAt(0).toUpperCase() + name.slice(1)
                      ];
                    }}
                  />
                  <Legend 
                    wrapperStyle={{ paddingTop: '20px' }}
                    formatter={(value) => {
                      const labels = {
                        sentiment: 'Sentiment (-1 to 1)',
                        engagement: 'Engagement (0-100)',
                        credibility: 'Credibility %',
                        controversy: 'Controversy (0-1)'
                      };
                      return labels[value] || value;
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="sentiment" 
                    stroke="#60A5FA" 
                    strokeWidth={3}
                    dot={{ fill: '#60A5FA', r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="engagement" 
                    stroke="#34D399" 
                    strokeWidth={3}
                    dot={{ fill: '#34D399', r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="credibility" 
                    stroke="#A78BFA" 
                    strokeWidth={3}
                    dot={{ fill: '#A78BFA', r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="controversy" 
                    stroke="#F87171" 
                    strokeWidth={3}
                    dot={{ fill: '#F87171', r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {activeView === 'topic-analysis' && (
            <div className="p-6 h-full">
              <h3 className="text-xl font-semibold mb-4">Topic Distribution at Time {timeIndex + 1}</h3>
              <ResponsiveContainer width="100%" height="90%">
                <BarChart data={prepareTopicData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="topic" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1F2937', border: 'none' }}
                    labelStyle={{ color: '#9CA3AF' }}
                  />
                  <Legend />
                  <Bar dataKey="count" fill="#60A5FA" />
                  <Bar dataKey="avgEngagement" fill="#34D399" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {activeView === 'advanced-time' && (
            <div className="p-6 h-full">
              <h3 className="text-xl font-semibold mb-2">Advanced Time Series Analysis</h3>
              <p className="text-sm text-gray-400 mb-4">
                All metrics normalized to 0-100 scale. Move mouse over chart to see actual values.
              </p>
              
              {/* Value Display Box */}
              {hoveredPoint && (
                <div className="absolute top-20 right-8 bg-gray-800 border border-gray-600 rounded-lg p-4 shadow-xl z-10">
                  <div className="text-sm font-semibold mb-2">Time Period: {hoveredPoint.time}</div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between gap-4">
                      <span className="text-blue-400">Sentiment:</span>
                      <span className="font-mono">{hoveredPoint.actualSentiment.toFixed(3)}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-green-400">Engagement:</span>
                      <span className="font-mono">{hoveredPoint.actualEngagement.toFixed(1)}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-purple-400">Credibility:</span>
                      <span className="font-mono">{(hoveredPoint.actualCredibility * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-red-400">Controversy:</span>
                      <span className="font-mono">{hoveredPoint.actualControversy.toFixed(3)}</span>
                    </div>
                  </div>
                </div>
              )}
              
              <ResponsiveContainer width="100%" height="80%">
                <LineChart 
                  data={prepareTimeSeriesData()}
                  margin={{ top: 5, right: 30, left: 60, bottom: 40 }}
                  onMouseMove={(e) => {
                    if (e && e.activePayload) {
                      setHoveredPoint(e.activePayload[0].payload);
                    }
                  }}
                  onMouseLeave={() => setHoveredPoint(null)}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis 
                    dataKey="time" 
                    stroke="#9CA3AF"
                    label={{ value: 'Time Period', position: 'insideBottom', offset: -5, style: { fill: '#9CA3AF' } }}
                  />
                  <YAxis 
                    stroke="#9CA3AF" 
                    domain={[0, 100]}
                    ticks={[0, 25, 50, 75, 100]}
                    label={{ value: 'Normalized Scale (0-100)', angle: -90, position: 'insideLeft', style: { fill: '#9CA3AF' } }}
                  />
                  <Tooltip
                    cursor={{ stroke: '#60A5FA', strokeWidth: 2, strokeDasharray: '5 5' }}
                    content={({ active, payload }) => {
                      if (!active || !payload || !payload[0]) return null;
                      return <div style={{ display: 'none' }} />;
                    }}
                  />
                  <Legend 
                    wrapperStyle={{ paddingTop: '20px' }}
                    iconType="line"
                    formatter={(value) => {
                      const labels = {
                        sentiment: 'Sentiment',
                        engagement: 'Engagement',
                        credibility: 'Credibility',
                        controversy: 'Controversy'
                      };
                      return labels[value] || value;
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="sentiment" 
                    stroke="#60A5FA" 
                    strokeWidth={3}
                    dot={{ fill: '#60A5FA', r: 4 }}
                    activeDot={false}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="engagement" 
                    stroke="#34D399" 
                    strokeWidth={3}
                    dot={{ fill: '#34D399', r: 4 }}
                    activeDot={false}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="credibility" 
                    stroke="#A78BFA" 
                    strokeWidth={3}
                    dot={{ fill: '#A78BFA', r: 4 }}
                    activeDot={false}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="controversy" 
                    stroke="#F87171" 
                    strokeWidth={3}
                    dot={{ fill: '#F87171', r: 4 }}
                    activeDot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
              
              {/* Scale Reference */}
              <div className="mt-4 grid grid-cols-4 gap-4 text-xs">
                <div className="bg-gray-800 p-3 rounded">
                  <div className="text-blue-400 font-semibold">Sentiment Range</div>
                  <div className="text-gray-400 mt-1">-1.0 to +1.0</div>
                </div>
                <div className="bg-gray-800 p-3 rounded">
                  <div className="text-green-400 font-semibold">Engagement Range</div>
                  <div className="text-gray-400 mt-1">0 to 100</div>
                </div>
                <div className="bg-gray-800 p-3 rounded">
                  <div className="text-purple-400 font-semibold">Credibility Range</div>
                  <div className="text-gray-400 mt-1">70% to 100%</div>
                </div>
                <div className="bg-gray-800 p-3 rounded">
                  <div className="text-red-400 font-semibold">Controversy Range</div>
                  <div className="text-gray-400 mt-1">0.0 to 1.0</div>
                </div>
              </div>
            </div>
          )}

          {activeView === 'emotion-radar' && (
            <div className="p-6 h-full">
              <h3 className="text-xl font-semibold mb-4">Emotional Landscape at Time {timeIndex + 1}</h3>
              <ResponsiveContainer width="100%" height="90%">
                <RadarChart data={prepareEmotionRadarData()}>
                  <PolarGrid stroke="#374151" />
                  <PolarAngleAxis dataKey="emotion" stroke="#9CA3AF" />
                  <PolarRadiusAxis stroke="#9CA3AF" domain={[0, 100]} />
                  <Radar 
                    name="Emotion Intensity" 
                    dataKey="value" 
                    stroke="#A78BFA" 
                    fill="#A78BFA" 
                    fillOpacity={0.6} 
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1F2937', border: 'none' }}
                    labelStyle={{ color: '#9CA3AF' }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Metrics Summary */}
        <div className="mt-4 grid grid-cols-4 gap-4">
          <div className="bg-gray-800 p-4 rounded">
            <div className="text-sm text-gray-400">Avg Sentiment</div>
            <div className="text-2xl font-bold text-blue-400">
              {(data[timeIndex].reduce((s, i) => s + i.sentiment, 0) / data[timeIndex].length).toFixed(2)}
            </div>
          </div>
          <div className="bg-gray-800 p-4 rounded">
            <div className="text-sm text-gray-400">Total Engagement</div>
            <div className="text-2xl font-bold text-green-400">
              {Math.round(data[timeIndex].reduce((s, i) => s + i.engagement, 0))}
            </div>
          </div>
          <div className="bg-gray-800 p-4 rounded">
            <div className="text-sm text-gray-400">Avg Credibility</div>
            <div className="text-2xl font-bold text-purple-400">
              {(data[timeIndex].reduce((s, i) => s + i.credibility, 0) / data[timeIndex].length * 100).toFixed(1)}%
            </div>
          </div>
          <div className="bg-gray-800 p-4 rounded">
            <div className="text-sm text-gray-400">Controversy Index</div>
            <div className="text-2xl font-bold text-red-400">
              {(data[timeIndex].reduce((s, i) => s + i.controversyIndex, 0) / data[timeIndex].length).toFixed(2)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ElectionAnalyticsViz;