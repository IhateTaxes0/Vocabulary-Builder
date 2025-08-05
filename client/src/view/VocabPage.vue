<template>
  <div class="page-wrapper">
    <div class="stars"></div>
    <div class="cosmic-bg"></div>
    <div class="container">
      <h1 class="title">
        <span class="title-glow">Vocabulary</span>
        <br>
        <span class="title-accent">Builder</span>
        <div class="title-underline"></div>
      </h1>

      <!-- Search Bar -->
      <div class="search-section">
        <div class="search-bar">
          <div class="search-icon">🔍</div>
          <input 
            v-model="searchTerm" 
            placeholder="Search vocabulary..." 
            @input="handleSearch"
            class="search-input"
          />
          <div class="search-effects"></div>
        </div>
      </div>

      <!-- Add Entry Form -->
      <div class="form-section">
        <div class="form-card">
          <div class="card-glow"></div>
          <h3 class="form-title">
            <span class="form-icon">✨</span>
            Add New Entry
            <span class="form-icon">✨</span>
          </h3>
          <div class="form-inline">
            <div class="input-group">
              <label>🇺🇸 English</label>
              <input v-model="form.language1" placeholder="Enter English word..." />
              <div class="input-ripple"></div>
            </div>
            <div class="input-group">
              <label>🇻🇳 Vietnamese</label>
              <input v-model="form.language2" placeholder="Enter Vietnamese word..." />
              <div class="input-ripple"></div>
            </div>
            <div class="input-group">
              <label>🇯🇵 Japanese</label>
              <input v-model="form.language3" placeholder="Enter Japanese word..." />
              <div class="input-ripple"></div>
            </div>
            <button class="add-btn" @click="addVocab">
              <span class="btn-text">Add Entry</span>
              <div class="btn-glow"></div>
              <div class="btn-ripple"></div>
            </button>
          </div>
        </div>
      </div>

      <!-- Sort Controls -->
      <div class="controls-section">
        <div class="controls">
          <div class="control-group">
            <label>🎯 Sort by:</label>
            <select v-model="sortField" @change="fetchSorted" class="futuristic-select">
              <option value="language1">🇺🇸 English</option>
              <option value="language2">🇻🇳 Vietnamese</option>
              <option value="language3">🇯🇵 Japanese</option>
            </select>
          </div>
          <div class="control-group">
            <label>📊 Order:</label>
            <select v-model="sortOrder" @change="fetchSorted" class="futuristic-select">
              <option value="asc">⬆️ Ascending</option>
              <option value="desc">⬇️ Descending</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Vocabulary Table -->
      <div class="table-section">
        <div class="table-container">
          <div class="table-header-glow"></div>
          <table class="vocab-table">
            <thead>
              <tr>
                <th><span class="header-text">🇺🇸 English</span></th>
                <th><span class="header-text">🇻🇳 Vietnamese</span></th>
                <th><span class="header-text">🇯🇵 Japanese</span></th>
                <th><span class="header-text">⚡ Actions</span></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in vocabList" :key="item._id" class="table-row">
                <td><span class="cell-content">{{ item.language1 }}</span></td>
                <td><span class="cell-content">{{ item.language2 }}</span></td>
                <td><span class="cell-content">{{ item.language3 }}</span></td>
                <td class="actions-cell">
                  <button class="action-btn edit-btn" @click="openEdit(item)">
                    <span>✏️ Edit</span>
                    <div class="btn-particles"></div>
                  </button>
                  <button class="action-btn delete-btn" @click="deleteVocab(item._id)">
                    <span>🗑️ Delete</span>
                    <div class="btn-particles"></div>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Edit Modal -->
      <div v-if="editingId" class="modal-overlay">
        <div class="modal">
          <div class="modal-particles"></div>
          <div class="modal-header">
            <h3>✨ Edit Vocabulary Entry ✨</h3>
            <div class="modal-accent"></div>
          </div>
          <div class="modal-body">
            <div class="input-group">
              <label>🇺🇸 English</label>
              <input v-model="form.language1" placeholder="English" />
              <div class="input-ripple"></div>
            </div>
            <div class="input-group">
              <label>🇻🇳 Vietnamese</label>
              <input v-model="form.language2" placeholder="Vietnamese" />
              <div class="input-ripple"></div>
            </div>
            <div class="input-group">
              <label>🇯🇵 Japanese</label>
              <input v-model="form.language3" placeholder="Japanese" />
              <div class="input-ripple"></div>
            </div>
          </div>
          <div class="modal-actions">
            <button class="modal-btn save-btn" @click="saveUpdate">
              <span>💾 Save Changes</span>
              <div class="btn-aurora"></div>
            </button>
            <button class="modal-btn cancel-btn" @click="cancelEdit">
              <span>❌ Cancel</span>
              <div class="btn-aurora"></div>
            </button>
          </div>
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
      searchTerm: '',
      vocabList: [],
      form: { language1: '', language2: '', language3: '' },
      editingId: null,
      sortField: 'language1',
      sortOrder: 'asc'
    };
  },
  mounted() {
    this.fetchSorted();
  },
  methods: {
    async handleSearch() {
      if (!this.searchTerm.trim()) {
        this.fetchSorted();
        return;
      }
      try {
        const res = await api.get(`/search?q=${encodeURIComponent(this.searchTerm)}`);
        this.vocabList = res.data;
      } catch (err) {
        console.error(err);
      }
    },
    async fetchSorted() {
      try {
        const res = await api.get(`/?sort=${this.sortField}&order=${this.sortOrder}`);
        this.vocabList = res.data;
      } catch (err) {
        console.error(err);
      }
    },
    async addVocab() {
      const { language1, language2, language3 } = this.form;
      if (!language1.trim() || !language2.trim() || !language3.trim() ||
          /^\d+$/.test(language1) || /^\d+$/.test(language2) || /^\d+$/.test(language3)) {
        alert('Please enter valid text.');
        return;
      }
      await api.post('/', this.form);
      this.form = { language1: '', language2: '', language3: '' };
      this.fetchSorted();
    },
    openEdit(item) {
      this.editingId = item._id;
      this.form = { ...item };
    },
    cancelEdit() {
      this.editingId = null;
      this.form = { language1: '', language2: '', language3: '' };
    },
    async saveUpdate() {
      await api.put(`/${this.editingId}`, this.form);
      this.cancelEdit();
      this.fetchSorted();
    },
    async deleteVocab(id) {
      await api.delete(`/${id}`);
      this.fetchSorted();
    }
  }
};
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.page-wrapper {
  min-height: 100vh;
  background: radial-gradient(ellipse at top, #1a1a3a 0%, #0a0a0a 50%), 
              linear-gradient(135deg, #0f0f23 0%, #1a1a2e 25%, #16213e 50%, #2d1b69 75%, #4a148c 100%);
  position: relative;
  overflow-x: hidden;
}

.cosmic-bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: 
    radial-gradient(circle at 25% 25%, rgba(138, 43, 226, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 75% 75%, rgba(0, 191, 255, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 50% 50%, rgba(255, 20, 147, 0.05) 0%, transparent 50%);
  animation: cosmicDrift 20s infinite ease-in-out;
  pointer-events: none;
  z-index: 0;
}

@keyframes cosmicDrift {
  0%, 100% { transform: rotate(0deg) scale(1); }
  50% { transform: rotate(180deg) scale(1.1); }
}

.stars {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: 
    radial-gradient(3px 3px at 20px 30px, #00ffff, transparent),
    radial-gradient(2px 2px at 40px 70px, rgba(255, 20, 147, 0.8), transparent),
    radial-gradient(1px 1px at 90px 40px, #fff, transparent),
    radial-gradient(2px 2px at 130px 80px, rgba(138, 43, 226, 0.6), transparent),
    radial-gradient(3px 3px at 160px 30px, #ff1493, transparent),
    radial-gradient(1px 1px at 200px 90px, rgba(0, 255, 255, 0.7), transparent);
  background-repeat: repeat;
  background-size: 250px 150px;
  animation: galaxyTwinkle 6s infinite ease-in-out;
  pointer-events: none;
  z-index: 1;
}

@keyframes galaxyTwinkle {
  0%, 100% { opacity: 0.4; transform: translateY(0px); }
  33% { opacity: 0.8; transform: translateY(-2px); }
  66% { opacity: 0.6; transform: translateY(2px); }
}

.container {
  position: relative;
  z-index: 2;
  padding: 2rem;
  max-width: 1200px;
  margin: auto;
}

.title {
  font-size: 4rem;
  margin-bottom: 3rem;
  text-align: center;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 4px;
  position: relative;
}

.title-glow {
  background: linear-gradient(45deg, #00ffff, #ff1493, #8a2be2, #00bfff);
  background-size: 400% 400%;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: gradientShift 3s ease-in-out infinite;
  text-shadow: 0 0 40px rgba(0, 255, 255, 0.6);
}

@keyframes gradientShift {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.title-accent {
  color: #ffffff;
  text-shadow: 0 0 30px rgba(255, 255, 255, 0.5), 0 0 60px rgba(138, 43, 226, 0.3);
  animation: titlePulse 2s ease-in-out infinite alternate;
}

@keyframes titlePulse {
  0% { text-shadow: 0 0 30px rgba(255, 255, 255, 0.5), 0 0 60px rgba(138, 43, 226, 0.3); }
  100% { text-shadow: 0 0 40px rgba(255, 255, 255, 0.8), 0 0 80px rgba(255, 20, 147, 0.5); }
}

.title-underline {
  position: absolute;
  bottom: -20px;
  left: 50%;
  transform: translateX(-50%);
  width: 200px;
  height: 4px;
  background: linear-gradient(90deg, transparent, #00ffff, #ff1493, transparent);
  border-radius: 2px;
  animation: underlineGlow 2s ease-in-out infinite alternate;
}

@keyframes underlineGlow {
  0% { box-shadow: 0 0 10px rgba(0, 255, 255, 0.5); }
  100% { box-shadow: 0 0 20px rgba(255, 20, 147, 0.8), 0 0 40px rgba(138, 43, 226, 0.4); }
}

.search-section {
  margin-bottom: 3rem;
}

.search-bar {
  position: relative;
  max-width: 700px;
  margin: 0 auto;
}

.search-icon {
  position: absolute;
  left: 20px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 1.4rem;
  z-index: 2;
  animation: searchPulse 2s ease-in-out infinite;
}

@keyframes searchPulse {
  0%, 100% { transform: translateY(-50%) scale(1); }
  50% { transform: translateY(-50%) scale(1.1); }
}

.search-input {
  width: 100%;
  padding: 20px 60px;
  border: 2px solid transparent;
  border-radius: 30px;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(20px);
  color: white;
  font-size: 1.2rem;
  transition: all 0.4s ease;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.3), inset 0 2px 10px rgba(255, 255, 255, 0.1);
}

.search-input:focus {
  outline: none;
  border-color: #00ffff;
  box-shadow: 0 0 40px rgba(0, 255, 255, 0.5), 0 0 80px rgba(255, 20, 147, 0.2);
  transform: scale(1.03);
  background: rgba(255, 255, 255, 0.12);
}

.search-input::placeholder {
  color: rgba(255, 255, 255, 0.7);
}

.form-section {
  margin-bottom: 3rem;
}

.form-card {
  position: relative;
  background: rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(25px);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 25px;
  padding: 2.5rem;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4), inset 0 2px 20px rgba(255, 255, 255, 0.05);
  overflow: hidden;
}

.card-glow {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  background: linear-gradient(45deg, #00ffff, #ff1493, #8a2be2, #00bfff);
  background-size: 400% 400%;
  border-radius: 25px;
  z-index: -1;
  opacity: 0.3;
  animation: gradientShift 4s ease-in-out infinite;
}

.form-title {
  color: #00ffff;
  font-size: 1.8rem;
  margin-bottom: 2rem;
  text-align: center;
  text-transform: uppercase;
  letter-spacing: 3px;
  text-shadow: 0 0 20px rgba(0, 255, 255, 0.5);
  animation: titleShimmer 3s ease-in-out infinite;
}

@keyframes titleShimmer {
  0%, 100% { color: #00ffff; text-shadow: 0 0 20px rgba(0, 255, 255, 0.5); }
  50% { color: #ff1493; text-shadow: 0 0 20px rgba(255, 20, 147, 0.5); }
}

.form-icon {
  display: inline-block;
  animation: iconSpin 3s linear infinite;
}

@keyframes iconSpin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.form-inline {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr auto;
  gap: 1.5rem;
  align-items: end;
}

.input-group {
  position: relative;
  display: flex;
  flex-direction: column;
}

.input-group label {
  color: rgba(255, 255, 255, 0.9);
  font-size: 1rem;
  margin-bottom: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  font-weight: 600;
}

.input-group input {
  padding: 15px 20px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10px);
  color: white;
  font-size: 1.1rem;
  transition: all 0.4s ease;
  position: relative;
}

.input-group input:focus {
  outline: none;
  border-color: #ff1493;
  box-shadow: 0 0 25px rgba(255, 20, 147, 0.4), inset 0 2px 10px rgba(255, 255, 255, 0.1);
  transform: translateY(-3px);
  background: rgba(255, 255, 255, 0.12);
}

.input-group input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.add-btn {
  position: relative;
  padding: 15px 30px;
  border: none;
  border-radius: 15px;
  background: linear-gradient(45deg, #00ffff, #ff1493, #8a2be2);
  background-size: 300% 300%;
  color: white;
  font-weight: 700;
  cursor: pointer;
  overflow: hidden;
  transition: all 0.4s ease;
  text-transform: uppercase;
  letter-spacing: 2px;
  font-size: 1rem;
  animation: buttonGradient 3s ease-in-out infinite;
}

@keyframes buttonGradient {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.add-btn:hover {
  transform: translateY(-5px) scale(1.05);
  box-shadow: 0 15px 35px rgba(0, 255, 255, 0.4), 0 0 50px rgba(255, 20, 147, 0.3);
}

.btn-glow {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.6), transparent);
  transition: left 0.6s;
}

.add-btn:hover .btn-glow {
  left: 100%;
}

.controls-section {
  margin-bottom: 3rem;
}

.controls {
  display: flex;
  justify-content: flex-end;
  gap: 3rem;
}

.control-group {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.control-group label {
  color: rgba(255, 255, 255, 0.9);
  font-size: 1rem;
  margin-bottom: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  font-weight: 600;
}

.futuristic-select {
  padding: 12px 20px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(15px);
  color: white;
  cursor: pointer;
  transition: all 0.4s ease;
  font-size: 1rem;
}

.futuristic-select:focus {
  outline: none;
  border-color: #00ffff;
  box-shadow: 0 0 25px rgba(0, 255, 255, 0.4);
  transform: translateY(-2px);
}

.futuristic-select option {
  background: #1a1a2e;
  color: white;
  padding: 10px;
}

.table-section {
  margin-bottom: 3rem;
}

.table-container {
  position: relative;
  background: rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(25px);
  border-radius: 25px;
  overflow: hidden;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4), inset 0 2px 20px rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.15);
}

.table-header-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #00ffff, #ff1493, #8a2be2, #00bfff);
  background-size: 400% 400%;
  animation: gradientShift 3s ease-in-out infinite;
}

.vocab-table {
  width: 100%;
  border-collapse: collapse;
}

.vocab-table th {
  background: linear-gradient(135deg, rgba(0, 255, 255, 0.15), rgba(255, 20, 147, 0.15), rgba(138, 43, 226, 0.1));
  padding: 25px;
  text-align: center;
  border-bottom: 2px solid rgba(255, 255, 255, 0.1);
}

.header-text {
  color: white;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 2px;
  font-size: 1.1rem;
  text-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
}

.table-row {
  transition: all 0.4s ease;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  position: relative;
}

.table-row:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: scale(1.02);
  box-shadow: 0 5px 20px rgba(0, 255, 255, 0.2);
}

.table-row:hover::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: linear-gradient(to bottom, #00ffff, #ff1493);
}

.vocab-table td {
  padding: 20px 25px;
  text-align: center;
}

.cell-content {
  color: rgba(255, 255, 255, 0.95);
  font-size: 1.1rem;
  font-weight: 500;
}

.actions-cell {
  display: flex;
  justify-content: center;
  gap: 15px;
}

.action-btn {
  position: relative;
  padding: 10px 20px;
  border: none;
  border-radius: 12px;
  color: white;
  cursor: pointer;
  font-size: 0.95rem;
  transition: all 0.4s ease;
  backdrop-filter: blur(10px);
  overflow: hidden;
  font-weight: 600;
}

.edit-btn {
  background: linear-gradient(45deg, #1976d2, #42a5f5, #00bcd4);
}

.edit-btn:hover {
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 10px 25px rgba(25, 118, 210, 0.5);
}

.delete-btn {
  background: linear-gradient(45deg, #d32f2f, #f44336, #ff5722);
}

.delete-btn:hover {
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 10px 25px rgba(211, 47, 47, 0.5);
}

.btn-particles {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.3) 1px, transparent 1px);
  background-size: 10px 10px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.action-btn:hover .btn-particles {
  opacity: 1;
  animation: particleFloat 1s ease-in-out infinite;
}

@keyframes particleFloat {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-2px); }
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(15px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: modalFadeIn 0.4s ease;
}

@keyframes modalFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal {
  position: relative;
  background: rgba(26, 26, 46, 0.95);
  backdrop-filter: blur(30px);
  border: 2px solid rgba(0, 255, 255, 0.3);
  border-radius: 25px;
  padding: 3rem;
  width: 90%;
  max-width: 600px;
  box-shadow: 0 30px 70px rgba(0, 0, 0, 0.6), inset 0 2px 20px rgba(255, 255, 255, 0.1);
  animation: modalSlideIn 0.4s ease;
  overflow: hidden;
}

@keyframes modalSlideIn {
  from { transform: translateY(-100px) scale(0.8); opacity: 0; }
  to { transform: translateY(0) scale(1); opacity: 1; }
}

.modal-particles {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    radial-gradient(circle at 20% 20%, rgba(0, 255, 255, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 80% 80%, rgba(255, 20, 147, 0.1) 0%, transparent 50%);
  animation: modalParticles 10s linear infinite;
  pointer-events: none;
}

@keyframes modalParticles {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.modal-header {
  text-align: center;
  margin-bottom: 2.5rem;
  position: relative;
}

.modal-header h3 {
  color: #00ffff;
  font-size: 2rem;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 3px;
  text-shadow: 0 0 25px rgba(0, 255, 255, 0.5);
  animation: modalTitleGlow 2s ease-in-out infinite alternate;
}

@keyframes modalTitleGlow {
  0% { text-shadow: 0 0 25px rgba(0, 255, 255, 0.5); }
  100% { text-shadow: 0 0 35px rgba(255, 20, 147, 0.7), 0 0 50px rgba(0, 255, 255, 0.3); }
}

.modal-accent {
  width: 80px;
  height: 4px;
  background: linear-gradient(45deg, #00ffff, #ff1493, #8a2be2);
  background-size: 200% 200%;
  margin: 15px auto;
  border-radius: 2px;
  animation: gradientShift 2s ease-in-out infinite;
  box-shadow: 0 0 15px rgba(0, 255, 255, 0.4);
}

.modal-body {
  margin-bottom: 2.5rem;
}

.modal-body .input-group {
  margin-bottom: 2rem;
  position: relative;
}

.modal-body input {
  width: 100%;
  padding: 18px 20px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10px);
  color: white;
  font-size: 1.1rem;
  transition: all 0.4s ease;
}

.modal-body input:focus {
  outline: none;
  border-color: #ff1493;
  box-shadow: 0 0 25px rgba(255, 20, 147, 0.4), inset 0 2px 10px rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
  background: rgba(255, 255, 255, 0.12);
}

.modal-body input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.input-ripple {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 0;
  height: 2px;
  background: linear-gradient(90deg, #00ffff, #ff1493);
  transition: width 0.4s ease;
  border-radius: 1px;
}

.input-group input:focus + .input-ripple {
  width: 100%;
}

.modal-actions {
  display: flex;
  justify-content: space-between;
  gap: 1.5rem;
}

.modal-btn {
  position: relative;
  flex: 1;
  padding: 18px 25px;
  border: none;
  border-radius: 15px;
  color: white;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.4s ease;
  text-transform: uppercase;
  letter-spacing: 2px;
  font-size: 1rem;
  overflow: hidden;
}

.save-btn {
  background: linear-gradient(45deg, #4caf50, #8bc34a, #cddc39);
  background-size: 200% 200%;
  animation: buttonGradient 3s ease-in-out infinite;
}

.save-btn:hover {
  transform: translateY(-4px) scale(1.03);
  box-shadow: 0 15px 35px rgba(76, 175, 80, 0.5);
}

.cancel-btn {
  background: linear-gradient(45deg, #757575, #9e9e9e, #bdbdbd);
  background-size: 200% 200%;
  animation: buttonGradient 3s ease-in-out infinite reverse;
}

.cancel-btn:hover {
  transform: translateY(-4px) scale(1.03);
  box-shadow: 0 15px 35px rgba(117, 117, 117, 0.5);
}

.btn-aurora {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
  transition: left 0.6s ease;
}

.modal-btn:hover .btn-aurora {
  left: 100%;
}

@media (max-width: 768px) {
  .form-inline {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
  
  .controls {
    flex-direction: column;
    align-items: center;
    gap: 1.5rem;
  }
  
  .actions-cell {
    flex-direction: column;
    gap: 10px;
  }
  
  .title {
    font-size: 2.8rem;
  }
  
  .container {
    padding: 1.5rem;
  }
  
  .modal {
    padding: 2rem;
    margin: 1rem;
  }
  
  .modal-actions {
    flex-direction: column;
    gap: 1rem;
  }
}
</style>