import { useState } from 'react';
import { motion } from 'framer-motion';
import { RiRobotLine, RiSendPlaneLine, RiFileCopyLine, RiRefreshLine, RiAlertLine } from 'react-icons/ri';
import { toast } from 'react-toastify';
import { useStudy } from '../context/StudyContext';
import { generateAIContent } from '../services/aiService';
import styles from './AITools.module.css';

const MODES = [
  { key: 'summary',   label: 'Summary',           desc: 'Structured explanation with key concepts and examples.' },
  { key: 'questions', label: 'Practice Questions', desc: '8–10 questions with answers for self-testing.'           },
  { key: 'flashcards',label: 'Flashcards',         desc: 'Flip-card revision for quick memory recall.'              },
  { key: 'ask',       label: 'Ask a Doubt',        desc: 'Type any question and get a clear, structured answer.'    },
];

// Robust flashcard parser — handles multiple AI output formats
function parseFlashcards(content) {
  // Strategy 1: Split by --- separator (clean format)
  const bySeparator = content.split(/\n\s*---+\s*\n/).map(s => s.trim()).filter(Boolean);

  // Strategy 2: Split by "Q:" at start of line (fallback for missing ---)
  const byQMarker = content.split(/(?=^Q\d*[:.]\s)/m).map(s => s.trim()).filter(Boolean);

  // Pick whichever produced more cards (likely the correct split)
  const rawCards = bySeparator.length >= byQMarker.length ? bySeparator : byQMarker;

  // Extract Q and A from each chunk
  const parsed = rawCards.map(chunk => {
    // Match Q: ... and A: ... allowing for Q1:, Q2:, etc.
    const qMatch = chunk.match(/Q\d*[:.]\s*([\s\S]*?)(?=\nA\d*[:.]\s)/i);
    const aMatch = chunk.match(/A\d*[:.]\s*([\s\S]*)/i);

    if (qMatch && aMatch) {
      return { q: qMatch[1].trim(), a: aMatch[1].trim() };
    }

    // Fallback: first line = question, rest = answer
    const lines = chunk.split('\n').filter(l => l.trim());
    if (lines.length >= 2) {
      const q = lines[0].replace(/^Q\d*[:.]\s*/i, '').trim();
      const a = lines.slice(1).join('\n').replace(/^A\d*[:.]\s*/i, '').trim();
      if (q && a) return { q, a };
    }

    return null;
  }).filter(Boolean);

  return parsed.length > 0 ? parsed : null;
}

function FlashcardView({ content }) {
  const cards = parseFlashcards(content);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // If parsing failed, show raw text
  if (!cards) return <pre className={styles.resultText}>{content}</pre>;

  const { q: question, a: answer } = cards[idx];

  return (
    <div className={styles.flashcardContainer}>
      <div className={styles.flashcardMeta}>Card {idx + 1} of {cards.length} — click to flip</div>
      <div
        className={`${styles.flashcard} ${flipped ? styles.flipped : ''}`}
        onClick={() => setFlipped(f => !f)}
      >
        <div className={styles.flashcardInner}>
          <div className={styles.flashcardFront}>
            <span className={styles.flashcardTag}>Q</span>
            <p>{question}</p>
          </div>
          <div className={styles.flashcardBack}>
            <span className={styles.flashcardTag}>A</span>
            <p>{answer}</p>
          </div>
        </div>
      </div>
      <div className={styles.flashcardNav}>
        <button className={styles.navBtn}
          onClick={() => { setIdx(i => Math.max(0, i - 1)); setFlipped(false); }}
          disabled={idx === 0}>Prev</button>
        <div className={styles.flashcardDots}>
          {cards.map((_, i) => (
            <span key={i}
              className={`${styles.dot} ${i === idx ? styles.activeDot : ''}`}
              onClick={() => { setIdx(i); setFlipped(false); }} />
          ))}
        </div>
        <button className={styles.navBtn}
          onClick={() => { setIdx(i => Math.min(cards.length - 1, i + 1)); setFlipped(false); }}
          disabled={idx === cards.length - 1}>Next</button>
      </div>
    </div>
  );
}

export default function AITools() {
  const { subjects, topics } = useStudy();
  const [mode, setMode] = useState('summary');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedTopicId, setSelectedTopicId]   = useState('');
  const [customPrompt, setCustomPrompt] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const filteredTopics = selectedSubjectId
    ? topics.filter(t => t.subjectId === selectedSubjectId)
    : topics;

  const selectedTopic   = topics.find(t => t.id === selectedTopicId);
  const selectedSubject = subjects.find(s => s.id === selectedSubjectId);

  const handleGenerate = async () => {
    if (!selectedTopicId && !customPrompt.trim()) {
      toast.error('Please select a topic or enter a custom prompt.');
      return;
    }

    setLoading(true);
    setResult('');
    setError('');

    try {
      const content = await generateAIContent({
        mode,
        topicName:    selectedTopic?.name  || '',
        subjectName:  selectedSubject?.name || '',
        customPrompt: customPrompt.trim() || undefined,
      });
      setResult(content);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    toast.success('Copied to clipboard!');
  };

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.sectionTitle}>AI Study Assistant</h2>
          <p className={styles.sectionSub}>Powered by Groq · LLaMA 3 70B · Free &amp; fast</p>
        </div>
      </div>

      <div className={styles.grid}>
        {/* ── Controls Panel ─────────────────────────────────── */}
        <div className={styles.panel}>

          {/* Mode */}
          <div className={styles.section}>
            <div className={styles.sectionLabel}>Mode</div>
            <div className={styles.modeGrid}>
              {MODES.map(m => (
                <button
                  key={m.key}
                  className={`${styles.modeBtn} ${mode === m.key ? styles.activeModeBtn : ''}`}
                  onClick={() => setMode(m.key)}
                  id={`mode-${m.key}`}
                >
                  <span className={styles.modeName}>{m.label}</span>
                  <span className={styles.modeDesc}>{m.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Subject + Topic */}
          <div className={styles.section}>
            <div className={styles.sectionLabel}>Subject &amp; Topic</div>
            <select
              className={styles.select}
              value={selectedSubjectId}
              onChange={e => { setSelectedSubjectId(e.target.value); setSelectedTopicId(''); }}
              id="ai-subject-select"
              aria-label="Select subject"
            >
              <option value="">All Subjects</option>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select
              className={styles.select}
              value={selectedTopicId}
              onChange={e => setSelectedTopicId(e.target.value)}
              style={{ marginTop: 8 }}
              id="ai-topic-select"
              aria-label="Select topic"
            >
              <option value="">— Select a topic —</option>
              {filteredTopics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>

          {/* Custom Prompt */}
          <div className={styles.section}>
            <div className={styles.sectionLabel}>Custom Prompt <span className={styles.optionalTag}>optional</span></div>
            <textarea
              className={styles.textarea}
              value={customPrompt}
              onChange={e => setCustomPrompt(e.target.value)}
              placeholder="Type any question or topic you'd like help with..."
              rows={4}
              id="ai-custom-prompt"
              aria-label="Custom prompt"
            />
          </div>

          <button
            className={styles.generateBtn}
            onClick={handleGenerate}
            disabled={loading}
            id="ai-generate-btn"
          >
            {loading
              ? <><RiRefreshLine className={styles.spin} /> Generating...</>
              : <><RiSendPlaneLine /> Generate</>
            }
          </button>
        </div>

        {/* ── Result Panel ────────────────────────────────────── */}
        <div className={styles.resultPanel}>
          <div className={styles.resultHeader}>
            <div className={styles.sectionLabel}>
              <RiRobotLine /> Output
            </div>
            {result && (
              <button className={styles.copyBtn} onClick={handleCopy}>
                <RiFileCopyLine /> Copy
              </button>
            )}
          </div>

          {loading && (
            <div className={styles.loadingBox}>
              <div className={styles.spinner} />
              <p>Generating content...</p>
            </div>
          )}

          {!loading && error && (
            <div className={styles.errorBox}>
              <RiAlertLine className={styles.errorIcon} />
              <div>
                <p className={styles.errorTitle}>Could not generate content</p>
                <p className={styles.errorMsg}>{error}</p>
              </div>
            </div>
          )}

          {!loading && !error && !result && (
            <div className={styles.placeholderBox}>
              <RiRobotLine className={styles.placeholderIcon} />
              <p>Select a topic and mode, then click Generate to get AI-powered study content.</p>
            </div>
          )}

          {!loading && !error && result && (
            <motion.div
              className={styles.resultBox}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {mode === 'flashcards'
                ? <FlashcardView content={result} />
                : <pre className={styles.resultText}>{result}</pre>
              }
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
