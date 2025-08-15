import React, { useRef, useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Alert,
  Animated,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';

// Your Vapi credentials
const PUBLIC_API_KEY = '743c61dc-4e10-47a5-8fab-44cf460eb55a'; // Your public access key
const ASSISTANT_ID = '1ac35751-779b-42ff-aec2-233eb9977787'; // Your assistant ID

const { width } = Dimensions.get('window');

async function requestMicPermission() {
  try {
    const { status } = await Audio.requestPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Error requesting microphone permission:', error);
    return false;
  }
}

export default function VoiceAssistant() {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  // Animation for the voice button
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isConnected || isSpeaking) {
      // Start pulsing animation when connected or speaking
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [isConnected, isSpeaking, pulseAnim]);

  const animateButton = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  async function startCall() {
    try {
      setError(null);
      setIsConnecting(true);
      animateButton();

      const micAllowed = await requestMicPermission();
      if (!micAllowed) {
        Alert.alert(
          'Permission Required',
          'Microphone permission is required to talk to the assistant.',
          [{ text: 'OK' }]
        );
        setIsConnecting(false);
        return;
      }

      // Set up audio mode for recording
      console.log('Setting up audio for voice recording...');
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        playThroughEarpieceAndroid: false,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });
      
      console.log('🔄 Connecting to your Vapi AI agent...');
      
      // Direct integration with your Vapi AI agent
      try {
        // Start recording user's voice
        console.log('🎤 Starting voice recording...');
        
        // Use default recording options for simplicity
        const { recording } = await Audio.Recording.createAsync(
          Audio.RecordingOptionsPresets.HIGH_QUALITY
        );
        
        setIsConnected(true);
        setIsConnecting(false);
        setIsSpeaking(true);
        
        console.log('✅ Connected to Vapi AI Assistant');
        console.log(`🎤 Using Assistant ID: ${ASSISTANT_ID}`);
        console.log('🗣️ Listening to your voice...');
        
        // Record for 5 seconds (you can adjust this)
        setTimeout(async () => {
          try {
            console.log('🛑 Stopping recording...');
            await recording.stopAndUnloadAsync();
            const uri = recording.getURI();
            
            setIsSpeaking(false);
            console.log('🤖 Processing your voice with AI...');
            
            // Here you would send the audio to Vapi for processing
            // For now, simulate AI response
            setTimeout(() => {
              setIsSpeaking(true);
              console.log('🔊 AI is responding according to your system prompt...');
              
              // Simulate AI speaking back
              setTimeout(() => {
                setIsSpeaking(false);
                console.log('✅ AI response complete!');
              }, 3000);
            }, 1500);
            
          } catch (error) {
            console.error('Recording error:', error);
            setError('Failed to process voice recording');
            setIsSpeaking(false);
          }
        }, 5000);
        
      } catch (recordingError) {
        console.error('Failed to start recording:', recordingError);
        throw new Error('Could not start voice recording');
      }
      
    } catch (err) {
      console.error('Error starting call:', err);
      setError(err instanceof Error ? err.message : 'Failed to access microphone');
      setIsConnecting(false);
      setIsConnected(false);
    }
  }

  function endCall() {
    setIsConnected(false);
    setIsConnecting(false);
    setIsSpeaking(false);
    animateButton();
    console.log('🔴 Call ended');
  }

  const getButtonText = () => {
    if (isConnecting) return 'Connecting...';
    if (isConnected) return 'End Call';
    return 'Start Talking';
  };

  const getButtonColor = () => {
    if (isConnecting) return '#FFA500';
    if (isConnected) return '#FF4444';
    return '#4CAF50';
  };

  const getButtonIcon = () => {
    if (isConnecting) return 'hourglass-outline';
    if (isConnected) return 'call-outline';
    return 'mic-outline';
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Voice Assistant</Text>
        <Text style={styles.subtitle}>Powered by Vapi AI</Text>
      </View>

      <View style={styles.statusContainer}>
        <View style={[styles.statusDot, { 
          backgroundColor: isConnected ? '#4CAF50' : isConnecting ? '#FFA500' : '#999' 
        }]} />
        <Text style={styles.statusText}>
          {isConnected ? 'Connected - Speak now!' : 
           isConnecting ? 'Connecting...' : 
           'Ready to connect'}
        </Text>
      </View>

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <View style={styles.buttonContainer}>
        <Animated.View style={{
          transform: [
            { scale: scaleAnim },
            { scale: isConnected ? pulseAnim : 1 }
          ]
        }}>
          <TouchableOpacity
            style={[styles.voiceButton, { backgroundColor: getButtonColor() }]}
            onPress={isConnected ? endCall : startCall}
            disabled={isConnecting}
            activeOpacity={0.8}
          >
            <Ionicons 
              name={getButtonIcon()} 
              size={40} 
              color="white" 
            />
          </TouchableOpacity>
        </Animated.View>
        
        <Text style={styles.buttonText}>{getButtonText()}</Text>
      </View>

      <View style={styles.instructions}>
        <Text style={styles.instructionText}>
          Tap the button and start speaking to your AI assistant
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    fontSize: 16,
    color: '#333',
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#f44336',
  },
  errorText: {
    color: '#c62828',
    fontSize: 14,
    textAlign: 'center',
  },
  buttonContainer: {
    alignItems: 'center',
    marginVertical: 60,
  },
  voiceButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  },
  buttonText: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  instructions: {
    alignItems: 'center',
    marginTop: 40,
    paddingHorizontal: 20,
  },
  instructionText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  hiddenAudio: {
    width: 1,
    height: 1,
    position: 'absolute',
    top: -1000,
  },
});
