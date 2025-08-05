<template>
  <div class="test-wrapper">
    <div class="cosmic-background"></div>
    <div class="floating-particles"></div>
    
    <div class="test-container">
      <h2 class="test-title">
        <span class="title-icon">🧠</span>
        <span class="title-text">Vocabulary Test</span>
        <span class="title-icon">⚡</span>
        <div class="title-glow-line"></div>
      </h2>

      <div class="config-section">
        <div class="config-card">
          <div class="card-aurora"></div>
          <h3 class="config-title">🎯 Test Configuration</h3>
          
          <div class="dropdowns">
            <div class="dropdown-group">
              <label class="dropdown-label">
                <span class="label-icon">📤</span>
                From Language:
              </label>
              <select v-model="fromLang" class="futuristic-dropdown">
                <option value="language1">🇺🇸 English</option>
                <option value="language2">🇻🇳 Vietnamese</option>
                <option value="language3">🇯🇵 Japanese</option>
              </select>
            </div>
            
            <div class="dropdown-group">
              <label class="dropdown-label">
                <span class="label-icon">📥</span>
                To Language:
              </label>
              <select v-model="toLang" class="futuristic-dropdown">
                <option value="language1">🇺🇸 English</option>
                <option value="language2">🇻🇳 Vietnamese</option>
                <option value="language3">🇯🇵 Japanese</option>
              </select>
            </div>
          </div>
          
          <button @click="loadTest" class="start-btn" :disabled="!canStartTest">
            <span class="btn-content">
              <span class="btn-icon">🚀</span>
              <span class="btn-text">Start Test</span>
            </span>
            <div class="btn-ripple"></div>
            <div class="btn-glow"></div>
          </button>
        </div>
      </div>

      <div v-if="currentWord" class="test-section">
        <div class="test-card">
          <div class="test-header">
            <h3 class="test-instruction">
              <span class="instruction-icon">🎯</span>
              Translate this word:
            </h3>
            <div class="score-display">
              <span class="score-label">Score:</span>
              <span class="score-number">{{ score }}/{{ totalAnswered }}</span>
              <div class="score-bar">
                <div class="score-fill" :style="{ width: scorePercentage + '%' }"></div>
              </div>
            </div>
          </div>
          
          <div class="word-display">
            <div class="word-card">
              <div class="word-glow"></div>
              <div class="current-word">{{ currentWord[fromLang] }}</div>
              <div class="word-language">{{ getLanguageName(fromLang) }}</div>
            </div>
            <div class="arrow-container">
              <div class="translation-arrow">
                <span>→</span>
              </div>
            </div>
            <div class="target-language">
              <div class="target-label">Translate to:</div>
              <div class="target-name">{{ getLanguageName(toLang) }}</div>
            </div>
          </div>
          
          <div class="answer-section">
            <div class="input-container">
              <input 
                v-model="userAnswer" 
                placeholder="Type your answer here..." 
                class="answer-input"
                @keyup.enter="checkAnswer"
                ref="answerInput"
              />
              <div class="input-glow"></div>
            </div>
            
            <button @click="checkAnswer" class="check-btn" :disabled="!userAnswer.trim()">
              <span class="btn-content">
                <span class="btn-icon">✅</span>
                <span class="btn-text">Check Answer</span>
              </span>
              <div class="btn-particles"></div>
            </button>
          </div>
          
          <div v-if="feedback" class="feedback-section">
            <div class="feedback-card" :class="{ 'correct': isCorrect, 'incorrect': !isCorrect }">
              <div class="feedback-icon">
                {{ isCorrect ? '🎉' : '💪' }}
              </div>
              <div class="feedback-text">{{ feedback }}</div>
              <div class="feedback-glow"></div>
            </div>
          </div>
          
          <div class="test-controls">
            <button @click="skipWord" class="skip-btn">
              <span class="btn-content">
                <span class="btn-icon">⏭️</span>
                <span class="btn-text">Skip</span>
              </span>
            </button>
            
            <button @click="resetTest" class="reset-btn">
              <span class="btn-content">
                <span class="btn-icon">🔄</span>
                <span class="btn-text">Reset</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      <div v-if="!currentWord && vocabList.length === 0" class="empty-state">
        <div class="empty-card">
          <div class="empty-icon">📚</div>
          <h3>No Vocabulary Available</h3>
          <p>Please add some vocabulary entries first to start testing!</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../api';

export default {
  data() {
    return {
      vocabList: [],
      currentWord: null,
      userAnswer: '',
      feedback: '',
      fromLang: 'language3', // default: Japanese
      toLang: 'language1',   // default: English
      score: 0,
      totalAnswered: 0,
      isCorrect: false
    };
  },
  computed: {
    canStartTest() {
      return this.fromLang !== this.toLang;
    },
    scorePercentage() {
      return this.totalAnswered > 0 ? (this.score / this.totalAnswered) * 100 : 0;
    }
  },
  methods: {
    async loadTest() {
      try {
        const res = await api.get('/');
        this.vocabList = res.data;
        this.getNewWord();
        this.feedback = '';
        this.userAnswer = '';
        this.score = 0;
        this.totalAnswered = 0;
        this.focusInput();
      } catch (err) {
        console.error(err);
      }
    },
    getNewWord() {
      if (!this.vocabList.length) return;
      const randomIndex = Math.floor(Math.random() * this.vocabList.length);
      this.currentWord = this.vocabList[randomIndex];
      this.feedback = '';
      this.userAnswer = '';
      this.focusInput();
    },
    checkAnswer() {
      if (!this.currentWord || !this.userAnswer.trim()) return;
      
      const correct = this.currentWord[this.toLang].trim().toLowerCase();
      const answer = this.userAnswer.trim().toLowerCase();
      this.isCorrect = answer === correct;
      
      this.totalAnswered++;
      if (this.isCorrect) {
        this.score++;
        this.feedback = '🎉 Excellent! Correct answer!';
      } else {
        this.feedback = `💪 Not quite! The correct answer is: ${this.currentWord[this.toLang]}`;
      }
      
      setTimeout(() => {
        this.getNewWord();
      }, 2000);
    },
    skipWord() {
      this.getNewWord();
    },
    resetTest() {
      this.score = 0;
      this.totalAnswered = 0;
      this.feedback = '';
      this.userAnswer = '';
      this.getNewWord();
    },
    focusInput() {
      this.$nextTick(() => {
        if (this.$refs.answerInput) {
          this.$refs.answerInput.focus();
        }
      });
    },
    getLanguageName(langCode) {
      const names = {
        'language1': 'English',
        'language2': 'Vietnamese', 
        'language3': 'Japanese'
      };
      return names[langCode] || langCode;
    }
  },
  mounted() {
    this.loadTest();
  }
};
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.test-wrapper {
  min-height: 100vh;
  background: radial-gradient(ellipse at center, #1a1a3a 0%, #0a0a0a 70%), 
              linear-gradient(135deg, #0f0f23 0%, #1a1a2e 25%, #2d1b69 50%, #4a148c 75%, #6a1b9a 100%);
  position: relative;
  overflow-x: hidden;
  padding: 2rem;
}

.cosmic-background {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: 
    radial-gradient(circle at 20% 30%, rgba(138, 43, 226, 0.15) 0%, transparent 60%),
    radial-gradient(circle at 80% 70%, rgba(0, 191, 255, 0.12) 0%, transparent 60%),
    radial-gradient(circle at 40% 80%, rgba(255, 20, 147, 0.08) 0%, transparent 50%);
  animation: cosmicFloat 25s infinite ease-in-out;
  pointer-events: none;
  z-index: 0;
}

@keyframes cosmicFloat {
  0%, 100% { transform: rotate(0deg) scale(1); opacity: 0.7; }
  33% { transform: rotate(120deg) scale(1.1); opacity: 0.9; }
  66% { transform: rotate(240deg) scale(0.9); opacity: 0.8; }
}

.floating-particles {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: 
    radial-gradient(2px 2px at 30px 40px, #00ffff, transparent),
    radial-gradient(3px 3px at 80px 20px, rgba(255, 20, 147, 0.8), transparent),
    radial-gradient(1px 1px at 120px 70px, #8a2be2, transparent),
    radial-gradient(2px 2px at 200px 100px, rgba(0, 255, 255, 0.6), transparent),
    radial-gradient(1px 1px at 250px 30px, #ff1493, transparent);
  background-repeat: repeat;
  background-size: 300px 200px;
  animation: particleDrift 8s infinite ease-in-out;
  pointer-events: none;
  z-index: 1;
}

@keyframes particleDrift {
  0%, 100% { transform: translateY(0px); opacity: 0.6; }
  50% { transform: translateY(-10px); opacity: 1; }
}

.test-container {
  position: relative;
  z-index: 2;
  max-width: 900px;
  margin: 0 auto;
}

.test-title {
  font-size: 3.5rem;
  margin-bottom: 3rem;
  text-align: center;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 4px;
  position: relative;
  color: transparent;
  background: linear-gradient(45deg, #00ffff, #ff1493, #8a2be2, #00bfff);
  background-size: 400% 400%;
  -webkit-background-clip: text;
  background-clip: text;
  animation: titleGradient 4s ease-in-out infinite;
}

@keyframes titleGradient {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.title-icon {
  display: inline-block;
  font-size: 3rem;
  margin: 0 20px;
  animation: iconBounce 2s ease-in-out infinite;
}

@keyframes iconBounce {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-10px) rotate(10deg); }
}

.title-glow-line {
  position: absolute;
  bottom: -15px;
  left: 50%;
  transform: translateX(-50%);
  width: 250px;
  height: 4px;
  background: linear-gradient(90deg, transparent, #00ffff, #ff1493, transparent);
  border-radius: 2px;
  animation: lineGlow 3s ease-in-out infinite;
}

@keyframes lineGlow {
  0%, 100% { box-shadow: 0 0 20px rgba(0, 255, 255, 0.5); }
  50% { box-shadow: 0 0 40px rgba(255, 20, 147, 0.8), 0 0 60px rgba(138, 43, 226, 0.4); }
}

.config-section {
  margin-bottom: 3rem;
}

.config-card {
  position: relative;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(25px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 25px;
  padding: 2.5rem;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4), inset 0 2px 20px rgba(255, 255, 255, 0.1);
  overflow: hidden;
}

.card-aurora {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  background: linear-gradient(45deg, #00ffff, #ff1493, #8a2be2, #00bfff);
  background-size: 400% 400%;
  border-radius: 25px;
  z-index: -1;
  opacity: 0.2;
  animation: auroraShift 6s ease-in-out infinite;
}

@keyframes auroraShift {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.config-title {
  color: #00ffff;
  font-size: 1.8rem;
  margin-bottom: 2rem;
  text-align: center;
  text-transform: uppercase;
  letter-spacing: 3px;
  text-shadow: 0 0 25px rgba(0, 255, 255, 0.6);
  animation: titlePulse 3s ease-in-out infinite;
}

@keyframes titlePulse {
  0%, 100% { text-shadow: 0 0 25px rgba(0, 255, 255, 0.6); }
  50% { text-shadow: 0 0 35px rgba(255, 20, 147, 0.8), 0 0 50px rgba(0, 255, 255, 0.4); }
}

.dropdowns {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  margin-bottom: 2rem;
}

.dropdown-group {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.dropdown-label {
  color: rgba(255, 255, 255, 0.9);
  font-size: 1.1rem;
  margin-bottom: 1rem;
  text-transform: uppercase;
  letter-spacing: 2px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.label-icon {
  font-size: 1.2rem;
  animation: iconPulse 2s ease-in-out infinite;
}

@keyframes iconPulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.futuristic-dropdown {
  padding: 15px 20px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(15px);
  color: white;
  cursor: pointer;
  transition: all 0.4s ease;
  font-size: 1rem;
  font-weight: 500;
  min-width: 200px;
}

.futuristic-dropdown:focus {
  outline: none;
  border-color: #00ffff;
  box-shadow: 0 0 30px rgba(0, 255, 255, 0.5);
  transform: translateY(-3px);
}

.futuristic-dropdown option {
  background: #1a1a2e;
  color: white;
  padding: 15px;
  font-weight: 500;
}

.start-btn {
  position: relative;
  width: 100%;
  max-width: 300px;
  margin: 0 auto;
  display: block;
  padding: 20px 40px;
  border: none;
  border-radius: 20px;
  background: linear-gradient(45deg, #00ffff, #ff1493, #8a2be2);
  background-size: 300% 300%;
  color: white;
  font-weight: 700;
  cursor: pointer;
  overflow: hidden;
  transition: all 0.4s ease;
  text-transform: uppercase;
  letter-spacing: 3px;
  font-size: 1.2rem;
  animation: buttonGradient 4s ease-in-out infinite;
}

@keyframes buttonGradient {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.start-btn:hover:not(:disabled) {
  transform: translateY(-5px) scale(1.05);
  box-shadow: 0 20px 40px rgba(0, 255, 255, 0.4), 0 0 60px rgba(255, 20, 147, 0.3);
}

.start-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  position: relative;
  z-index: 2;
}

.btn-icon {
  font-size: 1.3rem;
  animation: iconSpin 3s linear infinite;
}

@keyframes iconSpin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.btn-glow {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.6), transparent);
  transition: left 0.8s ease;
}

.start-btn:hover .btn-glow {
  left: 100%;
}

.test-section {
  margin-bottom: 2rem;
}

.test-card {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(25px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 25px;
  padding: 3rem;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4), inset 0 2px 20px rgba(255, 255, 255, 0.1);
}

.test-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.test-instruction {
  color: #ff1493;
  font-size: 1.5rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 2px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.instruction-icon {
  font-size: 1.8rem;
  animation: iconBounce 2s ease-in-out infinite;
}

.score-display {
  display: flex;
  align-items: center;
  gap: 15px;
  background: rgba(255, 255, 255, 0.1);
  padding: 10px 20px;
  border-radius: 15px;
  backdrop-filter: blur(10px);
}

.score-label {
  color: rgba(255, 255, 255, 0.8);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.score-number {
  color: #00ffff;
  font-weight: 700;
  font-size: 1.2rem;
  text-shadow: 0 0 10px rgba(0, 255, 255, 0.5);
}

.score-bar {
  width: 100px;
  height: 6px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
  overflow: hidden;
}

.score-fill {
  height: 100%;
  background: linear-gradient(90deg, #ff1493, #00ffff);
  border-radius: 3px;
  transition: width 0.6s ease;
  box-shadow: 0 0 10px rgba(0, 255, 255, 0.4);
}

.word-display {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 2rem;
  align-items: center;
  margin-bottom: 3rem;
}

.word-card {
  position: relative;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(15px);
  border: 2px solid rgba(0, 255, 255, 0.3);
  border-radius: 20px;
  padding: 3rem 2rem;
  text-align: center;
  overflow: hidden;
}

.word-glow {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  background: linear-gradient(45deg, #00ffff, #ff1493);
  background-size: 200% 200%;
  border-radius: 20px;
  z-index: -1;
  opacity: 0.3;
  animation: wordGlow 3s ease-in-out infinite;
}

@keyframes wordGlow {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.current-word {
  font-size: 2.5rem;
  font-weight: 700;
  color: white;
  margin-bottom: 1rem;
  text-shadow: 0 0 20px rgba(255, 255, 255, 0.5);
  animation: wordPulse 2s ease-in-out infinite;
}

@keyframes wordPulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

.word-language {
  color: #00ffff;
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 2px;
  font-weight: 600;
}

.arrow-container {
  display: flex;
  justify-content: center;
}

.translation-arrow {
  font-size: 3rem;
  color: #ff1493;
  animation: arrowPulse 1.5s ease-in-out infinite;
}

@keyframes arrowPulse {
  0%, 100% { transform: translateX(0px) scale(1); }
  50% { transform: translateX(10px) scale(1.1); }
}

.target-language {
  text-align: center;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 15px;
  padding: 2rem 1rem;
}

.target-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 0.5rem;
}

.target-name {
  color: #ff1493;
  font-size: 1.5rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 2px;
}

.answer-section {
  display: flex;
  gap: 1.5rem;
  align-items: end;
  margin-bottom: 2rem;
}

.input-container {
  position: relative;
  flex: 1;
}

.answer-input {
  width: 100%;
  padding: 20px 25px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(15px);
  color: white;
  font-size: 1.3rem;
  font-weight: 500;
  transition: all 0.4s ease;
  text-align: center;
}

.answer-input:focus {
  outline: none;
  border-color: #00ffff;
  box-shadow: 0 0 30px rgba(0, 255, 255, 0.5), inset 0 2px 15px rgba(255, 255, 255, 0.1);
  transform: translateY(-3px);
  background: rgba(255, 255, 255, 0.15);
}

.answer-input::placeholder {
  color: rgba(255, 255, 255, 0.6);
  text-align: center;
}

.input-glow {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 0;
  height: 3px;
  background: linear-gradient(90deg, #00ffff, #ff1493);
  border-radius: 2px;
  transition: width 0.4s ease;
}

.answer-input:focus + .input-glow {
  width: 100%;
}

.check-btn {
  position: relative;
  padding: 20px 30px;
  border: none;
  border-radius: 20px;
  background: linear-gradient(45deg, #4caf50, #8bc34a, #cddc39);
  background-size: 200% 200%;
  color: white;
  font-weight: 700;
  cursor: pointer;
  overflow: hidden;
  transition: all 0.4s ease;
  text-transform: uppercase;
  letter-spacing: 2px;
  font-size: 1rem;
  animation: checkButtonGradient 3s ease-in-out infinite;
}

@keyframes checkButtonGradient {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.check-btn:hover:not(:disabled) {
  transform: translateY(-4px) scale(1.05);
  box-shadow: 0 15px 35px rgba(76, 175, 80, 0.5);
}

.check-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-particles {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.3) 1px, transparent 1px);
  background-size: 15px 15px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.check-btn:hover .btn-particles {
  opacity: 1;
  animation: particlesMove 2s linear infinite;
}

@keyframes particlesMove {
  0% { transform: translate(0, 0); }
  100% { transform: translate(-15px, -15px); }
}

.feedback-section {
  margin-bottom: 2rem;
}

.feedback-card {
  position: relative;
  padding: 2rem;
  border-radius: 20px;
  backdrop-filter: blur(20px);
  border: 2px solid;
  text-align: center;
  overflow: hidden;
  animation: feedbackSlide 0.5s ease-out;
}

@keyframes feedbackSlide {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

.feedback-card.correct {
  background: rgba(76, 175, 80, 0.15);
  border-color: #4caf50;
  box-shadow: 0 0 40px rgba(76, 175, 80, 0.3);
}

.feedback-card.incorrect {
  background: rgba(255, 152, 0, 0.15);
  border-color: #ff9800;
  box-shadow: 0 0 40px rgba(255, 152, 0, 0.3);
}

.feedback-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  animation: feedbackBounce 0.6s ease-out;
}

@keyframes feedbackBounce {
  0% { transform: scale(0); }
  50% { transform: scale(1.2); }
  100% { transform: scale(1); }
}

.feedback-text {
  color: white;
  font-size: 1.3rem;
  font-weight: 600;
  text-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
}

.feedback-glow {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border-radius: 20px;
  z-index: -1;
  opacity: 0.4;
  animation: feedbackGlow 2s ease-in-out infinite;
}

.correct .feedback-glow {
  background: linear-gradient(45deg, #4caf50, #8bc34a);
  background-size: 200% 200%;
}

.incorrect .feedback-glow {
  background: linear-gradient(45deg, #ff9800, #ffb74d);
  background-size: 200% 200%;
}

@keyframes feedbackGlow {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.test-controls {
  display: flex;
  justify-content: center;
  gap: 1.5rem;
}

.skip-btn, .reset-btn {
  position: relative;
  padding: 15px 25px;
  border: none;
  border-radius: 15px;
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.4s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
  overflow: hidden;
}

.skip-btn {
  background: linear-gradient(45deg, #ff9800, #ffb74d);
}

.skip-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 25px rgba(255, 152, 0, 0.4);
}

.reset-btn {
  background: linear-gradient(45deg, #9c27b0, #ba68c8);
}

.reset-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 25px rgba(156, 39, 176, 0.4);
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
}

.empty-card {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 25px;
  padding: 3rem;
  max-width: 500px;
  margin: 0 auto;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 2rem;
  animation: emptyIconFloat 3s ease-in-out infinite;
}

@keyframes emptyIconFloat {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}

.empty-card h3 {
  color: #ff1493;
  font-size: 2rem;
  margin-bottom: 1rem;
  text-transform: uppercase;
  letter-spacing: 2px;
}

.empty-card p {
  color: rgba(255, 255, 255, 0.8);
  font-size: 1.2rem;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .test-wrapper {
    padding: 1rem;
  }
  
  .test-title {
    font-size: 2.5rem;
  }
  
  .dropdowns {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
  
  .word-display {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
  
  .arrow-container {
    order: 2;
  }
  
  .target-language {
    order: 3;
  }
  
  .translation-arrow {
    transform: rotate(90deg);
  }
  
  .answer-section {
    flex-direction: column;
    gap: 1rem;
  }
  
  .test-header {
    flex-direction: column;
    text-align: center;
  }
  
  .test-controls {
    flex-direction: column;
    align-items: center;
  }
  
  .config-card, .test-card {
    padding: 2rem;
  }
  
  .current-word {
    font-size: 2rem;
  }
}
</style>