'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Treasure } from '@/data/treasures';
import { X, Camera } from 'lucide-react';

interface ARTreasureViewProps {
  treasure: Treasure;
  onCollect: () => void;
  onClose: () => void;
}

const ARTreasureView: React.FC<ARTreasureViewProps> = ({ treasure, onCollect, onClose }) => {
  const modelViewerRef = useRef<any>(null);
  const [isARSupported, setIsARSupported] = useState(true);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isModelReady, setIsModelReady] = useState(false);
  const [debugMessage, setDebugMessage] = useState<string>('');

  useEffect(() => {
    // Dynamically import model-viewer
    if (typeof window !== 'undefined') {
      import('@google/model-viewer').catch((err) => {
        console.error('Failed to load model-viewer:', err);
        setIsARSupported(false);
      });
    }
  }, []);

  useEffect(() => {
    const modelViewer = modelViewerRef.current;
    if (!modelViewer) return;

    // Track loading progress
    const handleProgress = (event: any) => {
      const progress = event.detail.totalProgress * 100;
      setLoadingProgress(progress);
      console.log('Loading progress:', progress + '%');
    };

    // Track when model loads successfully
    const handleLoad = () => {
      console.log('✅ Model loaded successfully!');
      setLoadingProgress(100);
      setIsModelReady(true);
      
      // Can't auto-launch AR on iOS/Safari - needs user interaction
      console.log('📸 Model ready! Waiting for user to tap AR button...');
    };

    // Track errors
    const handleError = (event: any) => {
      console.error('❌ Model loading error:', event.detail);
      setLoadError('Failed to load 3D model. Please try again.');
    };

    modelViewer.addEventListener('progress', handleProgress);
    modelViewer.addEventListener('load', handleLoad);
    modelViewer.addEventListener('error', handleError);

    return () => {
      modelViewer.removeEventListener('progress', handleProgress);
      modelViewer.removeEventListener('load', handleLoad);
      modelViewer.removeEventListener('error', handleError);
    };
  }, []);

  const handleModelClick = () => {
    if (!hasInteracted) {
      setHasInteracted(true);
      // Give haptic feedback if available
      if (navigator.vibrate) {
        navigator.vibrate(50);
      }
      // Trigger collection after short delay
      setTimeout(() => {
        onCollect();
      }, 300);
    }
  };

  if (!isARSupported) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-white text-xl font-bold mb-4">AR Not Supported</h2>
          <p className="text-white/70 mb-6">Your device doesn't support AR viewing</p>
          <button
            onClick={onClose}
            className="bg-pink-400 text-black px-6 py-3 rounded-xl font-medium"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const handleARButtonClick = async () => {
    const modelViewer = modelViewerRef.current;
    
    setDebugMessage('Attempting to launch AR...');
    
    if (!modelViewer) {
      setDebugMessage('ERROR: Model viewer not loaded');
      return;
    }

    // Check AR availability
    const canAR = modelViewer.canActivateAR;
    setDebugMessage(`AR Available: ${canAR}`);
    
    if (canAR) {
      try {
        setDebugMessage('Calling activateAR()...');
        await modelViewer.activateAR();
        setDebugMessage('AR activated!');
      } catch (error: any) {
        setDebugMessage(`ERROR: ${error.message || 'Failed to activate AR'}`);
      }
    } else {
      setDebugMessage('ERROR: AR not supported on this device/browser. Try Safari on iOS or Chrome on Android.');
    }
  };

  return (
    <div className="relative w-full h-screen bg-black">
      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-30 bg-neutral-900/90 backdrop-blur-xl rounded-full p-3 text-white hover:bg-neutral-800 transition"
      >
        <X size={24} />
      </button>

      {/* Model Viewer */}
      <model-viewer
        ref={modelViewerRef}
        src={treasure.modelUrl}
        alt={treasure.name}
        ar
        ar-modes="webxr scene-viewer quick-look"
        camera-controls
        auto-rotate
        shadow-intensity="1"
        environment-image="neutral"
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: '#000000',
        }}
        onClick={handleModelClick}
      >
        {/* AR Button - Hidden, we'll use custom button */}
        <button slot="ar-button" style={{ display: 'none' }} />

        {/* Loading Indicator */}
        <div slot="progress-bar" className="absolute inset-0 flex items-center justify-center bg-black/90">
          <div className="text-white text-center max-w-md px-6">
            {loadError ? (
              <>
                <div className="text-red-400 text-5xl mb-4">⚠️</div>
                <p className="text-lg font-bold text-red-400">{loadError}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-4 bg-pink-400 text-black px-6 py-2 rounded-xl font-medium"
                >
                  Reload
                </button>
              </>
            ) : (
              <>
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-pink-400 border-t-transparent mx-auto mb-4"></div>
                <p className="text-xl font-bold mb-2">Preparing AR Camera...</p>
                <p className="text-sm text-white/70 mb-4">Loading 3D model</p>
                <div className="w-full bg-white/20 rounded-full h-3 mt-4">
                  <div 
                    className="bg-pink-400 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${loadingProgress}%` }}
                  />
                </div>
                <p className="text-sm text-pink-400 font-bold mt-2">{Math.round(loadingProgress)}%</p>
              </>
            )}
          </div>
        </div>
      </model-viewer>

      {/* Big AR Launch Button - Shows when model is ready */}
      {isModelReady && !hasInteracted && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-30">
          <div className="text-center px-6 max-w-md">
            <button
              onClick={handleARButtonClick}
              className="bg-pink-400 text-black px-12 py-6 rounded-2xl font-bold text-xl shadow-2xl hover:bg-pink-300 transition flex items-center gap-3 mx-auto mb-4"
            >
              <Camera size={28} />
              Launch AR Camera
            </button>
            
            {/* Debug info visible on screen */}
            {debugMessage && (
              <div className="bg-white/10 border border-white/30 rounded-xl p-4 mb-4">
                <p className="text-white text-sm font-mono break-words">{debugMessage}</p>
              </div>
            )}
            
            <p className="text-white/70 text-sm mt-4">Point your camera at the floor or table</p>
            <p className="text-white/50 text-xs mt-2">Tap treasure to collect it</p>
            
            {/* Device/Browser info */}
            <div className="mt-6 bg-white/5 rounded-lg p-3 text-xs text-white/40">
              <p>Device: {navigator.userAgent.includes('iPhone') ? 'iPhone' : navigator.userAgent.includes('Android') ? 'Android' : 'Unknown'}</p>
              <p>Browser: {navigator.userAgent.includes('Safari') ? 'Safari' : navigator.userAgent.includes('Chrome') ? 'Chrome' : 'Other'}</p>
            </div>
          </div>
        </div>
      )}

      {/* Treasure Info */}
      <div className="absolute top-20 left-0 right-0 z-20 px-6">
        <div className="bg-neutral-900/90 backdrop-blur-xl rounded-2xl p-4 text-center">
          <h2 className="text-white text-xl font-bold">{treasure.name}</h2>
          <p className="text-white/60 text-sm mt-1">{treasure.rarity} • {treasure.points} points</p>
        </div>
      </div>
    </div>
  );
};

export default ARTreasureView;

