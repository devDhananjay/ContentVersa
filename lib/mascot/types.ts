export type MascotState =
  | "IDLE"
  | "GREETING"
  | "LISTENING"
  | "THINKING"
  | "SPEAKING"
  | "HAPPY"
  | "SAD"
  | "CONFUSED"
  | "SURPRISED"
  | "CELEBRATING"
  | "SLEEPING"
  | "ERROR";

export type MascotEmotion =
  | "happy"
  | "excited"
  | "sad"
  | "thinking"
  | "confused"
  | "surprised"
  | "curious"
  | "laughing"
  | "sleeping"
  | "listening"
  | "talking"
  | "worried"
  | "celebrating"
  | "shy"
  | "neutral";

export type MascotGesture =
  | "waveHello"
  | "waveGoodbye"
  | "thumbsUp"
  | "clap"
  | "point"
  | "thinkChin"
  | "typeLaptop"
  | "stretch"
  | "dance"
  | "celebrate"
  | "scratchHead"
  | "speakHands"
  | "nodYes"
  | "shakeNo";

export type CameraPreset = "front" | "threeQuarter" | "closeUp" | "side" | "fullBody";
export type BackdropTheme = "ivory" | "studioDark" | "saffron" | "transparent";
export type HeadphoneStyle = "none" | "charcoal" | "saffron" | "indigo" | "pearl";
export type RenderQuality = "high" | "balanced" | "low";

export type MascotViseme =
  | "closed"
  | "neutral"
  | "ah"
  | "ee"
  | "ih"
  | "oh"
  | "oo"
  | "mbp"
  | "fv"
  | "l";

export interface MascotSnapshot {
  state: MascotState;
  emotion: MascotEmotion;
  emotionIntensity: number;
  gesture: MascotGesture | null;
  gestureElapsed: number;
  gestureDuration: number;
  speaking: boolean;
  listening: boolean;
  lipLevel: number;
  viseme: MascotViseme;
  mouthOpen: number;
  mouthWidth: number;
  mouthRound: number;
  cursorX: number;
  cursorY: number;
  animationSpeed: number;
  inactivitySeconds: number;
}

export const ALL_EMOTIONS: { id: MascotEmotion; label: string }[] = [
  { id: "happy", label: "Happy" },
  { id: "excited", label: "Excited" },
  { id: "sad", label: "Sad" },
  { id: "thinking", label: "Thinking" },
  { id: "confused", label: "Confused" },
  { id: "surprised", label: "Surprised" },
  { id: "curious", label: "Curious" },
  { id: "laughing", label: "Laughing" },
  { id: "sleeping", label: "Sleeping" },
  { id: "listening", label: "Listening" },
  { id: "talking", label: "Talking" },
  { id: "worried", label: "Worried" },
  { id: "celebrating", label: "Celebrating" },
  { id: "shy", label: "Shy" },
  { id: "neutral", label: "Neutral" },
];

export const ALL_GESTURES: { id: MascotGesture; label: string }[] = [
  { id: "waveHello", label: "Wave Hello" },
  { id: "waveGoodbye", label: "Wave Goodbye" },
  { id: "thumbsUp", label: "Thumbs Up" },
  { id: "clap", label: "Clap Hands" },
  { id: "point", label: "Point" },
  { id: "thinkChin", label: "Think (Chin)" },
  { id: "typeLaptop", label: "Type on Laptop" },
  { id: "stretch", label: "Stretch" },
  { id: "dance", label: "Dance" },
  { id: "celebrate", label: "Celebrate" },
  { id: "scratchHead", label: "Scratch Head" },
  { id: "speakHands", label: "Speak Hands" },
  { id: "nodYes", label: "Nod Yes" },
  { id: "shakeNo", label: "Shake No" },
];
