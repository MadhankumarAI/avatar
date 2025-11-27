// // components/MinimizedAvatar.tsx
// import React, { useState, useRef, useEffect, useMemo } from 'react';
// import {
//   View,
//   StyleSheet,
//   TouchableOpacity,
//   Animated,
//   PanResponder,
//   Dimensions,
//   ActivityIndicator,
// } from 'react-native';
// import { WebView } from 'react-native-webview';
// import { LinearGradient } from 'expo-linear-gradient';
// import { Ionicons } from '@expo/vector-icons';
// import AvatarSessionManager from '../utils/AvatarSessionManager';

// const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
// const MINIMIZED_SIZE = 200;
// const DRAG_PADDING = 20;

// interface MinimizedAvatarProps {
//   initialPosition?: { x: number; y: number };
//   onExpand?: () => void;
//   onClose?: () => void;
//   size?: number;
// }

// export default function MinimizedAvatar({
//   initialPosition,
//   onExpand,
//   onClose,
//   size = MINIMIZED_SIZE,
// }: MinimizedAvatarProps) {
//   const [isLoading, setIsLoading] = useState(true);
//   const [session, setSession] = useState(AvatarSessionManager.getSession());

//   const pan = useRef(
//     new Animated.ValueXY(
//       initialPosition || {
//         x: SCREEN_WIDTH - size - DRAG_PADDING,
//         y: SCREEN_HEIGHT - size - 100,
//       }
//     )
//   ).current;

//   const scaleAnim = useRef(new Animated.Value(1)).current;
//   const webViewRef = useRef<WebView>(null);

//   useEffect(() => {
//     const initSession = async () => {
//       await AvatarSessionManager.initialize();
//       setSession(AvatarSessionManager.getSession());
//       setIsLoading(false);
//     };
//     initSession();
//   }, []);

//   const avatarHtml = useMemo(() => {
//     if (!session) return '';
    
//     // FORCE REGENERATE - Don't use cache for now to apply fixes
//     const html = generateMinimizedViewerHtml(
//       session.modelUrl,
//       session.profile,
//       session.avatarId
//     );

//     // Cache the new version
//     AvatarSessionManager.cacheHtml(session.avatarId, html);
//     return html;
//   }, [session?.avatarId, session?.modelUrl]);

//   const panResponder = useRef(
//     PanResponder.create({
//       onStartShouldSetPanResponder: () => true,
//       onMoveShouldSetPanResponder: () => true,
//       onPanResponderGrant: () => {
//         pan.setOffset({ x: pan.x._value, y: pan.y._value });
//         pan.setValue({ x: 0, y: 0 });

//         Animated.spring(scaleAnim, {
//           toValue: 1.1,
//           useNativeDriver: false,
//         }).start();
//       },
//       onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
//         useNativeDriver: false,
//       }),
//       onPanResponderRelease: () => {
//         pan.flattenOffset();
//         Animated.spring(scaleAnim, {
//           toValue: 1,
//           useNativeDriver: false,
//         }).start();

//         let finalX = pan.x._value;
//         let finalY = pan.y._value;

//         finalX = Math.max(DRAG_PADDING, Math.min(finalX, SCREEN_WIDTH - size - DRAG_PADDING));
//         finalY = Math.max(DRAG_PADDING, Math.min(finalY, SCREEN_HEIGHT - size - DRAG_PADDING));

//         Animated.spring(pan, {
//           toValue: { x: finalX, y: finalY },
//           useNativeDriver: false,
//           tension: 80,
//           friction: 8,
//         }).start();
//       },
//     })
//   ).current;

//   if (isLoading) {
//     return (
//       <View style={[styles.loadingContainer, { width: size, height: size }]}>
//         <ActivityIndicator size="small" color="#667eea" />
//       </View>
//     );
//   }

//   if (!session) return null;

//   return (
//     <Animated.View
//       {...panResponder.panHandlers}
//       style={[
//         styles.container,
//         {
//           width: size,
//           height: size,
//           transform: [{ translateX: pan.x }, { translateY: pan.y }, { scale: scaleAnim }],
//         },
//       ]}
//     >
//       <View style={styles.touchable}>
//         <TouchableOpacity style={styles.expandTouchable} onPress={onExpand}>
//           <View
//             style={[
//               styles.content,
//               { borderColor: session.profile?.theme?.accent || '#667eea' },
//             ]}
//           >
//             <WebView
//               ref={webViewRef}
//               source={{ html: avatarHtml }}
//               style={styles.webView}
//               javaScriptEnabled={true}
//               scrollEnabled={false}
//               pointerEvents="none"
//               cacheEnabled={true}
//             />

//             <LinearGradient
//               colors={session.profile?.theme?.primary || ['#667eea', '#764ba2']}
//               style={styles.expandIndicator}
//             >
//               <Ionicons name="expand" size={16} color="#fff" />
//             </LinearGradient>
//           </View>

//           <View style={styles.dragIndicator}>
//             <View style={styles.dragDot} />
//             <View style={styles.dragDot} />
//             <View style={styles.dragDot} />
//           </View>
//         </TouchableOpacity>

//         {onClose && (
//           <TouchableOpacity style={styles.closeButton} onPress={onClose}>
//             <Ionicons name="close-circle" size={24} color="#fff" />
//           </TouchableOpacity>
//         )}
//       </View>
//     </Animated.View>
//   );
// }

// /* ------------------------------------------------------------------------- */
// /*  FIXED HTML — NO ROTATION, NO IDLE ANIMATION, CLOSE-UP FACE CAMERA       */
// /* ------------------------------------------------------------------------- */

// function generateMinimizedViewerHtml(modelUrl: string, profile: any) {
//   return `
// <!DOCTYPE html>
// <html>
// <head>
//   <meta name="viewport" content="width=device-width, initial-scale=1">
//   <style>
//     body { margin: 0; overflow: hidden; }
//     canvas { width: 100vw; height: 100vh; }
//   </style>
// </head>
// <body>
//   <script type="importmap">
//     {
//       "imports": {
//         "three": "https://cdn.jsdelivr.net/npm/three@0.157.0/build/three.module.js",
//         "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.157.0/examples/jsm/"
//       }
//     }
//   </script>

//   <script type="module">
//     import * as THREE from 'three';
//     import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

//     const scene = new THREE.Scene();
//     scene.background = new THREE.Color('${profile.theme?.accent || '#222'}');

//     const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
//     const renderer = new THREE.WebGLRenderer({ antialias: true });
//     renderer.setPixelRatio(1.2);
//     renderer.setSize(window.innerWidth, window.innerHeight);
//     document.body.appendChild(renderer.domElement);

//     const ambient = new THREE.AmbientLight(0xffffff, 1.9);
//     scene.add(ambient);

//     const loader = new GLTFLoader();
//     let mixer = null;

//     loader.load('${modelUrl}', (gltf) => {
//       const model = gltf.scene;
//       scene.add(model);

//       /* STOP ALL ANIMATIONS */
//       if (gltf.animations && gltf.animations.length > 0) {
//         mixer = new THREE.AnimationMixer(model);
//         gltf.animations.forEach(clip => {
//           const action = mixer.clipAction(clip);
//           action.stop();
//         });
//       }

//       const box = new THREE.Box3().setFromObject(model);
//       const center = box.getCenter(new THREE.Vector3());
//       const size = box.getSize(new THREE.Vector3());

//       /* CENTER MODEL AT ORIGIN */
//       model.position.sub(center);

//       /* VERY CLOSE FACE CAMERA - HEAD/FACE FOCUS */
//       const faceHeight = size.y * 0.35; /* Head is in upper 35% of model */
//       const faceDistance = size.y * 0.45; /* Very close to face */

//       camera.position.set(0, faceHeight, faceDistance);
//       camera.lookAt(0, faceHeight, 0);
//     });

//     const clock = new THREE.Clock();
    
//     function animate() {
//       requestAnimationFrame(animate);
      
//       /* NO mixer updates - model stays completely still */
      
//       renderer.render(scene, camera);
//     }
//     animate();
//   </script>
// </body>
// </html>
// `;
// }

// /* ------------------------------------------------------------------------- */
// /*                             STYLES                                       */
// /* ------------------------------------------------------------------------- */

// const styles = StyleSheet.create({
//   container: {
//     position: 'absolute',
//     zIndex: 9999,
//   },
//   loadingContainer: {
//     position: 'absolute',
//     zIndex: 9999,
//     backgroundColor: 'rgba(102, 126, 234, 0.2)',
//     borderRadius: 20,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   touchable: {
//     width: '100%',
//     height: '100%',
//   },
//   expandTouchable: {
//     width: '100%',
//     height: '100%',
//   },
//   content: {
//     width: '100%',
//     height: '100%',
//     borderRadius: 20,
//     overflow: 'hidden',
//     backgroundColor: '#1a1a2e',
//     borderWidth: 3,
//   },
//   webView: { flex: 1, backgroundColor: 'transparent' },
//   expandIndicator: {
//     position: 'absolute',
//     top: 8,
//     right: 8,
//     width: 20,
//     height: 20,
//     borderRadius: 16,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   closeButton: {
//     position: 'absolute',
//     top: 8,
//     left: 8,
//     width: 20,
//     height: 20,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   dragIndicator: {
//     position: 'absolute',
//     bottom: 8,
//     left: '50%',
//     marginLeft: -15,
//     flexDirection: 'row',
//     gap: 4,
//     backgroundColor: 'rgba(0, 0, 0, 0.7)',
//     paddingHorizontal: 8,
//     paddingVertical: 4,
//     borderRadius: 12,
//   },
//   dragDot: {
//     width: 4,
//     height: 4,
//     borderRadius: 2,
//     backgroundColor: '#fff',
//     opacity: 0.7,
//   },
// });


// components/MinimizedAvatar.tsx
import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Animated,
  PanResponder,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AvatarSessionManager from '../utils/AvatarSessionManager';
import AvatarSpeechManager from '../utils/AvatarSpeechManager';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const MINIMIZED_SIZE = 240;
const DRAG_PADDING = 20;

interface MinimizedAvatarProps {
  initialPosition?: { x: number; y: number };
  onExpand?: () => void;
  onClose?: () => void;
  size?: number;
  textToSpeak?: string; // New prop for speech
  autoSpeak?: boolean; // Auto-speak on mount
}

export default function MinimizedAvatar({
  initialPosition,
  onExpand,
  onClose,
  size = MINIMIZED_SIZE,
  textToSpeak,
  autoSpeak = false,
}: MinimizedAvatarProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [session, setSession] = useState(AvatarSessionManager.getSession());
  const [isSpeaking, setIsSpeaking] = useState(false);

  const pan = useRef(
    new Animated.ValueXY(
      initialPosition || {
        x: SCREEN_WIDTH - size - DRAG_PADDING,
        y: SCREEN_HEIGHT - size - 100,
      }
    )
  ).current;

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const webViewRef = useRef<WebView>(null);

  useEffect(() => {
    const initSession = async () => {
      await AvatarSessionManager.initialize();
      setSession(AvatarSessionManager.getSession());
      setIsLoading(false);
    };
    initSession();

    // Setup speech callbacks
    AvatarSpeechManager.setOnViseme((viseme) => {
      // Send viseme to WebView for lip-sync
      if (webViewRef.current) {
        webViewRef.current.injectJavaScript(`
          if (window.updateViseme) {
            window.updateViseme('${viseme}');
          }
        `);
      }
    });

    AvatarSpeechManager.setOnSpeechEnd(() => {
      setIsSpeaking(false);
    });

    return () => {
      AvatarSpeechManager.stop();
    };
  }, []);

  // Auto-speak on mount or when textToSpeak changes
  useEffect(() => {
    if (textToSpeak && autoSpeak && !isLoading) {
      handleSpeak(textToSpeak);
    }
  }, [textToSpeak, autoSpeak, isLoading]);

  const avatarHtml = useMemo(() => {
    if (!session) return '';
    
    // FORCE REGENERATE - Don't use cache for now to apply fixes
    const html = generateMinimizedViewerHtml(
      session.modelUrl,
      session.profile,
      session.avatarId
    );

    // Cache the new version
    AvatarSessionManager.cacheHtml(session.avatarId, html);
    return html;
  }, [session?.avatarId, session?.modelUrl]);

  const handleSpeak = async (text: string) => {
    if (!text || isSpeaking) return;
    
    setIsSpeaking(true);
    
    try {
      await AvatarSpeechManager.speak(text, {
        language: 'en-IN',
        pitch: 1.0,
        rate: 0.95,
      });
    } catch (error) {
      console.error('Speech error:', error);
      setIsSpeaking(false);
    }
  };

  const handleStopSpeaking = () => {
    AvatarSpeechManager.stop();
    setIsSpeaking(false);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        pan.setOffset({ x: pan.x._value, y: pan.y._value });
        pan.setValue({ x: 0, y: 0 });

        Animated.spring(scaleAnim, {
          toValue: 1.1,
          useNativeDriver: false,
        }).start();
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: () => {
        pan.flattenOffset();
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: false,
        }).start();

        let finalX = pan.x._value;
        let finalY = pan.y._value;

        finalX = Math.max(DRAG_PADDING, Math.min(finalX, SCREEN_WIDTH - size - DRAG_PADDING));
        finalY = Math.max(DRAG_PADDING, Math.min(finalY, SCREEN_HEIGHT - size - DRAG_PADDING));

        Animated.spring(pan, {
          toValue: { x: finalX, y: finalY },
          useNativeDriver: false,
          tension: 80,
          friction: 8,
        }).start();
      },
    })
  ).current;

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { width: size, height: size }]}>
        <ActivityIndicator size="small" color="#667eea" />
      </View>
    );
  }

  if (!session) return null;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.container,
        {
          width: size,
          height: size,
          transform: [{ translateX: pan.x }, { translateY: pan.y }, { scale: scaleAnim }],
        },
      ]}
    >
      <View style={styles.touchable}>
        <TouchableOpacity style={styles.expandTouchable} onPress={onExpand}>
          <View
            style={[
              styles.content,
              { borderColor: session.profile?.theme?.accent || '#667eea' },
            ]}
          >
            <WebView
              ref={webViewRef}
              source={{ html: avatarHtml }}
              style={styles.webView}
              javaScriptEnabled={true}
              scrollEnabled={false}
              pointerEvents="none"
              cacheEnabled={true}
            />

            <LinearGradient
              colors={session.profile?.theme?.primary || ['#667eea', '#764ba2']}
              style={styles.expandIndicator}
            >
              <Ionicons name="expand" size={16} color="#fff" />
            </LinearGradient>

            {/* Speaking indicator */}
            {isSpeaking && (
              <View style={styles.speakingIndicator}>
                <View style={[styles.soundWave, styles.wave1]} />
                <View style={[styles.soundWave, styles.wave2]} />
                <View style={[styles.soundWave, styles.wave3]} />
              </View>
            )}
          </View>

          <View style={styles.dragIndicator}>
            <View style={styles.dragDot} />
            <View style={styles.dragDot} />
            <View style={styles.dragDot} />
          </View>
        </TouchableOpacity>

        {onClose && (
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close-circle" size={24} color="#fff" />
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  );
}

/* ------------------------------------------------------------------------- */
/*  HTML WITH LIP-SYNC AND EXPRESSIONS                                      */
/* ------------------------------------------------------------------------- */

function generateMinimizedViewerHtml(modelUrl: string, profile: any) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    body { margin: 0; overflow: hidden; }
    canvas { width: 100vw; height: 100vh; }
  </style>
</head>
<body>
  <script type="importmap">
    {
      "imports": {
        "three": "https://cdn.jsdelivr.net/npm/three@0.157.0/build/three.module.js",
        "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.157.0/examples/jsm/"
      }
    }
  </script>

  <script type="module">
    import * as THREE from 'three';
    import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('${profile.theme?.accent || '#222'}');

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(1.2);
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 1.9);
    scene.add(ambient);

    const loader = new GLTFLoader();
    let mixer = null;
    let model = null;
    let morphTargets = {};

    // Viseme to morph target mapping
    const visemeMap = {
      'aa': ['mouthOpen', 'jawOpen'],
      'ee': ['mouthSmile'],
      'ih': ['mouthOpen'],
      'oh': ['mouthOpen', 'mouthFunnel'],
      'ou': ['mouthFunnel'],
      'pp': ['mouthClose', 'mouthPucker'],
      'ff': ['mouthUpperUp'],
      'th': ['mouthOpen'],
      'ss': ['mouthSmile'],
      'll': ['mouthOpen'],
      'rr': ['mouthOpen'],
      'ww': ['mouthFunnel'],
      'neutral': []
    };

    loader.load('${modelUrl}', (gltf) => {
      model = gltf.scene;
      scene.add(model);

      // Find mesh with morph targets
      model.traverse((child) => {
        if (child.isMesh && child.morphTargetDictionary) {
          morphTargets = child.morphTargetDictionary;
          child.morphTargetInfluences = child.morphTargetInfluences || [];
        }
      });

      /* STOP ALL ANIMATIONS */
      if (gltf.animations && gltf.animations.length > 0) {
        mixer = new THREE.AnimationMixer(model);
        gltf.animations.forEach(clip => {
          const action = mixer.clipAction(clip);
          action.stop();
        });
      }

      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());

      /* CENTER MODEL AT ORIGIN */
      model.position.sub(center);

      /* VERY CLOSE FACE CAMERA - HEAD/FACE FOCUS */
      const faceHeight = size.y * 0.35;
      const faceDistance = size.y * 0.45;

      camera.position.set(0, faceHeight, faceDistance);
      camera.lookAt(0, faceHeight, 0);
    });

    // Global function for React Native to call
    window.updateViseme = (viseme) => {
      if (!model) return;

      // Reset all morph targets
      model.traverse((child) => {
        if (child.isMesh && child.morphTargetInfluences) {
          child.morphTargetInfluences.fill(0);
        }
      });

      // Apply viseme morph targets
      const targets = visemeMap[viseme] || [];
      model.traverse((child) => {
        if (child.isMesh && child.morphTargetDictionary) {
          targets.forEach(targetName => {
            const index = child.morphTargetDictionary[targetName];
            if (index !== undefined) {
              // Smooth transition
              const current = child.morphTargetInfluences[index] || 0;
              child.morphTargetInfluences[index] = THREE.MathUtils.lerp(current, 0.7, 0.3);
            }
          });

          // Add subtle blink during speech
          if (viseme !== 'neutral' && Math.random() < 0.05) {
            const blinkIndex = child.morphTargetDictionary['eyeBlinkLeft'];
            if (blinkIndex !== undefined) {
              child.morphTargetInfluences[blinkIndex] = 1.0;
              setTimeout(() => {
                child.morphTargetInfluences[blinkIndex] = 0;
              }, 150);
            }
          }
        }
      });
    };

    const clock = new THREE.Clock();
    
    function animate() {
      requestAnimationFrame(animate);
      
      /* NO mixer updates - model stays still unless speaking */
      
      renderer.render(scene, camera);
    }
    animate();
  </script>
</body>
</html>
`;
}

/* ------------------------------------------------------------------------- */
/*                             STYLES                                       */
/* ------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    zIndex: 9999,
  },
  loadingContainer: {
    position: 'absolute',
    zIndex: 9999,
    backgroundColor: 'rgba(102, 126, 234, 0.2)',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  touchable: {
    width: '100%',
    height: '100%',
  },
  expandTouchable: {
    width: '100%',
    height: '100%',
  },
  content: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#1a1a2e',
    borderWidth: 3,
  },
  webView: { flex: 1, backgroundColor: 'transparent' },
  expandIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dragIndicator: {
    position: 'absolute',
    bottom: 8,
    left: '50%',
    marginLeft: -15,
    flexDirection: 'row',
    gap: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  dragDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#fff',
    opacity: 0.7,
  },
  speakingIndicator: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    flexDirection: 'row',
    gap: 3,
    backgroundColor: 'rgba(102, 126, 234, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 12,
  },
  soundWave: {
    width: 3,
    backgroundColor: '#fff',
    borderRadius: 2,
  },
  wave1: {
    height: 12,
    animation: 'wave 0.6s ease-in-out infinite',
  },
  wave2: {
    height: 16,
    animation: 'wave 0.6s ease-in-out 0.2s infinite',
  },
  wave3: {
    height: 12,
    animation: 'wave 0.6s ease-in-out 0.4s infinite',
  },
});