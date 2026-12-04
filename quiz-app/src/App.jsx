import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  GraduationCap,
  Bookmark,
  HelpCircle,
  Moon,
  Sun,
  ChevronLeft,
  ChevronRight,
  Clock,
  RotateCcw,
  Search,
  Check,
  X,
  AlertCircle,
  AlertTriangle,
  Keyboard,
  ExternalLink,
  Award,
  Sparkles,
  Trophy,
  Flame,
  Volume2,
  VolumeX,
  Zap,
  Crown,
  Star,
  ShieldCheck,
  CheckCircle2,
  Trash2,
  Lock,
  Layers,
  Shuffle,
  Eye,
  EyeOff,
  Landmark
} from 'lucide-react';
import { SUBJECTS, DEFAULT_SUBJECT_ID } from './data/subjects';
import {
  playClickSound,
  playCorrectSound,
  playWrongSound,
  playComboSound,
  playLevelUpSound,
  isAudioMuted,
  setAudioMuted
} from './utils/sound';

function getLevelTitle(level, titles) {
  const list = titles || [
    'Tập sự',
    'Người tìm Chân lý',
    'Học giả',
    'Chiến sĩ Thực tiễn',
    'Bậc thầy Nhận thức',
    'Nhà tư tưởng',
    'Lý luận gia Cốt cán',
    'Đại Học giả Thượng thừa'
  ];
  const idx = Math.min(Math.max(0, level - 1), list.length - 1);
  return list[idx];
}

const BADGES = [
  { id: 'first_correct', title: 'Bước Chân Đầu Tiên', desc: 'Trả lời đúng câu hỏi đầu tiên trong ngân hàng', icon: 'zap' },
  { id: 'streak_3', title: 'Khí Thế Sôi Sục', desc: 'Đạt chuỗi Combo 3 câu đúng liên tiếp', icon: 'flame' },
  { id: 'streak_7', title: 'Bất Khả Chiến Bại', desc: 'Đạt chuỗi Combo 7 câu đúng liên tiếp', icon: 'crown' },
  { id: 'exp_500', title: 'Tích Lũy Tri Thức', desc: 'Đạt từ 500 điểm kinh nghiệm (EXP) trở lên', icon: 'star' },
  { id: 'century', title: 'Bách Khoa 100 Câu', desc: 'Đã hoàn thành 100 câu hỏi trắc nghiệm', icon: 'award' },
  { id: 'bookmarker', title: 'Cẩn Tắc Vô Ưu', desc: 'Đã đánh dấu lưu trữ ít nhất 5 câu hỏi khó', icon: 'bookmark' },
  { id: 'fix_5_wrongs', title: 'Khắc Kỷ Cầu Tiến', desc: 'Đã ôn luyện và sửa đúng ít nhất 5 câu hỏi từng làm sai', icon: 'shield' },
  { id: 'quizlet_study', title: 'Tốc Ký Flashcard', desc: 'Đã ôn tập và lật xem các thẻ ghi nhớ Quizlet', icon: 'zap' },
  { id: 'exam_passed', title: 'Vượt Ải Khảo Thí', desc: 'Hoàn thành bài thi thử 50 câu đạt từ 7.0 điểm', icon: 'shield' },
  { id: 'exam_rank_s', title: 'Thủ Khoa Rank S', desc: 'Đạt Rank S xuất sắc (từ 9.0 điểm trở lên) trong bài thi', icon: 'trophy' },
];

function getInitialStreak() {
  try {
    const today = new Date().toISOString().split('T')[0];
    const lastDate = localStorage.getItem('mln_last_streak_date');
    const savedStreak = parseInt(localStorage.getItem('mln_streak_count') || '1', 10);
    if (!lastDate) {
      localStorage.setItem('mln_last_streak_date', today);
      localStorage.setItem('mln_streak_count', '1');
      return 1;
    }
    if (lastDate === today) {
      return savedStreak;
    }
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    if (lastDate === yesterday) {
      const nextStreak = savedStreak + 1;
      localStorage.setItem('mln_last_streak_date', today);
      localStorage.setItem('mln_streak_count', String(nextStreak));
      return nextStreak;
    } else {
      localStorage.setItem('mln_last_streak_date', today);
      localStorage.setItem('mln_streak_count', '1');
      return 1;
    }
  } catch {
    return 1;
  }
}

function getQuestionShuffleWeight(questionId, seed) {
  let h = (Number(questionId) ^ Number(seed)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

export default function App() {
  // Theme state
  const [theme, setTheme] = useState(() => localStorage.getItem('mln_theme') || 'dark');
  
  // Subject State: 'mln111' | 'mln122'
  const [subjectId, setSubjectId] = useState(() => {
    return localStorage.getItem('mln_current_subject') || DEFAULT_SUBJECT_ID;
  });

  const currentSubject = SUBJECTS[subjectId] || SUBJECTS[DEFAULT_SUBJECT_ID];
  const rawQuestions = currentSubject.questions;
  const CHAPTERS = currentSubject.chapters;
  const TOPICS = currentSubject.topics;

  // App Mode: 'study' | 'quizlet' | 'exam'
  const [mode, setMode] = useState('study');

  // Quizlet Mode States
  const [quizletIndex, setQuizletIndex] = useState(0);
  const [quizletFlipped, setQuizletFlipped] = useState(false);
  const [quizletAutoReveal, setQuizletAutoReveal] = useState(false);
  const [quizletShuffled, setQuizletShuffled] = useState(false);
  const [quizletShuffleSeed, setQuizletShuffleSeed] = useState(0);
  const [quizletViewMode, setQuizletViewMode] = useState('card'); // 'card' | 'quiz' | 'list'
  const [quizletQuizStyle, setQuizletQuizStyle] = useState('single'); // 'single' | 'scroll'
  const [quizletAutoNext, setQuizletAutoNext] = useState(false);
  const [quizletTempMulti, setQuizletTempMulti] = useState({}); // { [questionId]: ['A', 'B'] }
  const [expandedListIds, setExpandedListIds] = useState(new Set());
  const quizletAutoNextTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (quizletAutoNextTimerRef.current) {
        clearTimeout(quizletAutoNextTimerRef.current);
      }
    };
  }, []);

  // Order Mode: 'logic' (Mạch kiến thức chuẩn) | 'src' (Thứ tự câu gốc)
  const [orderMode, setOrderMode] = useState(() => {
    try {
      return localStorage.getItem('mln_order_mode') || 'logic';
    } catch {
      return 'logic';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('mln_order_mode', orderMode);
    } catch {}
  }, [orderMode]);

  // Gamification States
  const [exp, setExp] = useState(() => {
    try {
      return parseInt(localStorage.getItem('mln_player_exp') || '0', 10);
    } catch {
      return 0;
    }
  });

  const [streak] = useState(getInitialStreak);
  const [combo, setCombo] = useState(0);
  const [isMuted, setIsMuted] = useState(() => isAudioMuted());
  const [showBadgesModal, setShowBadgesModal] = useState(false);
  const [toast, setToast] = useState(null);

  // Unlocked Badges (Set of IDs)
  const [unlockedBadges, setUnlockedBadges] = useState(() => {
    try {
      const saved = localStorage.getItem('mln_unlocked_badges');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  // Calculate Level and EXP Progress
  const level = useMemo(() => Math.floor(exp / 100) + 1, [exp]);
  const expInLevel = useMemo(() => exp % 100, [exp]);

  // Study filters
  const [selectedChapter, setSelectedChapter] = useState('all');
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [onlyWrong, setOnlyWrong] = useState(false);
  const [onlyDaiHoi, setOnlyDaiHoi] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);

  // Dai Hoi Dang questions count
  const daiHoiCount = useMemo(() => {
    return rawQuestions.filter(q => q.isDaiHoi || /(đại hội|đại hôi|đai hội)/i.test(q.question + ' ' + (q.explanation || ''))).length;
  }, [rawQuestions]);

  // Bookmarks (Set of question ids)
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      const bKey = `mln_bookmarks_${subjectId}`;
      const saved = localStorage.getItem(bKey) || (subjectId === 'mln111' ? localStorage.getItem('mln_bookmarks') : null);
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  // Wrong questions bank (Set of question ids)
  const [wrongQuestions, setWrongQuestions] = useState(() => {
    try {
      const wKey = `mln_wrong_questions_${subjectId}`;
      const saved = localStorage.getItem(wKey) || (subjectId === 'mln111' ? localStorage.getItem('mln_wrong_questions') : null);
      if (saved) return new Set(JSON.parse(saved));
      if (subjectId === 'mln111') {
        const savedAnswers = localStorage.getItem('mln_study_answers');
        if (savedAnswers) {
          const parsed = JSON.parse(savedAnswers);
          const wrongs = Object.keys(parsed)
            .filter((id) => parsed[id]?.isCorrect === false)
            .map(Number);
          return new Set(wrongs);
        }
      }
      return new Set();
    } catch {
      return new Set();
    }
  });

  // Fixed wrong questions counter for achievements
  const [fixedWrongCount, setFixedWrongCount] = useState(() => {
    try {
      return parseInt(localStorage.getItem('mln_fixed_wrong_count') || '0', 10);
    } catch {
      return 0;
    }
  });

  // Study answers record: { [questionId]: { selected: ['A'], isCorrect: true } }
  const [studyAnswers, setStudyAnswers] = useState(() => {
    try {
      const aKey = `mln_study_answers_${subjectId}`;
      const saved = localStorage.getItem(aKey) || (subjectId === 'mln111' ? localStorage.getItem('mln_study_answers') : null);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Multi-choice temporary selection in study mode
  const [tempMultiSelections, setTempMultiSelections] = useState([]);
  
  // Explanation visibility
  const [showExplanation, setShowExplanation] = useState(false);
  
  // Modal for shortcuts help
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);

  // Mobile question matrix modal
  const [showMobileMatrixModal, setShowMobileMatrixModal] = useState(false);

  // Jump to question input
  const [jumpInput, setJumpInput] = useState('');

  // Touch swipe gesture handlers for mobile devices
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;

    // Minimum swipe distance 45px and predominantly horizontal
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.3) {
      if (deltaX < 0) {
        // Swiped left -> Next question
        if (mode === 'study') {
          if (safeCurrentIndex < filteredQuestions.length - 1) {
            playClickSound();
            setCurrentIndex((prev) => prev + 1);
            setShowExplanation(false);
          }
        } else if (mode === 'quizlet') {
          if (safeQuizletIndex < quizletQuestions.length - 1) {
            playClickSound();
            setQuizletIndex((prev) => prev + 1);
            if (!quizletAutoReveal) setQuizletFlipped(false);
          }
        } else if (mode === 'exam' && examStatus === 'active') {
          if (examCurrentIndex < examQuestions.length - 1) {
            playClickSound();
            setExamCurrentIndex((prev) => prev + 1);
          }
        }
      } else {
        // Swiped right -> Previous question
        if (mode === 'study') {
          if (safeCurrentIndex > 0) {
            playClickSound();
            setCurrentIndex((prev) => prev - 1);
            setShowExplanation(false);
          }
        } else if (mode === 'quizlet') {
          if (safeQuizletIndex > 0) {
            playClickSound();
            setQuizletIndex((prev) => prev - 1);
            if (!quizletAutoReveal) setQuizletFlipped(false);
          }
        } else if (mode === 'exam' && examStatus === 'active') {
          if (examCurrentIndex > 0) {
            playClickSound();
            setExamCurrentIndex((prev) => prev - 1);
          }
        }
      }
    }
  };

  // ---------------- EXAM STATE ----------------
  const [examStatus, setExamStatus] = useState('intro'); // 'intro' | 'active' | 'result'
  const [examQuestions, setExamQuestions] = useState([]);
  const [examCurrentIndex, setExamCurrentIndex] = useState(0);
  const [examAnswers, setExamAnswers] = useState({}); // { [questionId]: ['A'] }
  const [examBookmarks, setExamBookmarks] = useState(new Set());
  const [timeLeft, setTimeLeft] = useState(60 * 60); // 60 minutes in seconds
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [reviewMode, setReviewMode] = useState(false);
  const [examEarnedExp, setExamEarnedExp] = useState(0);

  // Helper to trigger gamified toast notification
  const triggerToast = useCallback((title, subtitle) => {
    setToast({ title, subtitle });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  }, []);

  // Helper to unlock badges
  const unlockBadge = useCallback((badgeId) => {
    setUnlockedBadges((prev) => {
      if (prev.has(badgeId)) return prev;
      const next = new Set(prev);
      next.add(badgeId);
      localStorage.setItem('mln_unlocked_badges', JSON.stringify(Array.from(next)));
      const badgeObj = BADGES.find(b => b.id === badgeId);
      if (badgeObj) {
        playLevelUpSound();
        triggerToast('🏆 MỞ KHÓA HUY HIỆU!', badgeObj.title);
      }
      return next;
    });
  }, [triggerToast]);

  // Helper to add EXP and detect Level-Up
  const addExp = useCallback((amount) => {
    setExp((prev) => {
      const next = prev + amount;
      localStorage.setItem('mln_player_exp', String(next));
      const oldLevel = Math.floor(prev / 100) + 1;
      const newLevel = Math.floor(next / 100) + 1;
      if (newLevel > oldLevel) {
        playLevelUpSound();
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.3 }
        });
        triggerToast(`🎉 THĂNG CẤP: LEVEL ${newLevel}!`, `Danh hiệu: ${getLevelTitle(newLevel, currentSubject.levelTitles)}`);
      }
      if (next >= 500) {
        unlockBadge('exp_500');
      }
      return next;
    });
  }, [triggerToast, unlockBadge]);

  // Sync theme to root DOM
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('mln_theme', theme);
  }, [theme]);

  // Sync bookmarks to localStorage (namespaced per subject)
  useEffect(() => {
    localStorage.setItem(`mln_bookmarks_${subjectId}`, JSON.stringify(Array.from(bookmarks)));
    if (subjectId === 'mln111') {
      localStorage.setItem('mln_bookmarks', JSON.stringify(Array.from(bookmarks)));
    }
    if (bookmarks.size >= 5) {
      unlockBadge('bookmarker');
    }
  }, [bookmarks, subjectId, unlockBadge]);

  // Sync wrong questions to localStorage (namespaced per subject)
  useEffect(() => {
    localStorage.setItem(`mln_wrong_questions_${subjectId}`, JSON.stringify(Array.from(wrongQuestions)));
    if (subjectId === 'mln111') {
      localStorage.setItem('mln_wrong_questions', JSON.stringify(Array.from(wrongQuestions)));
    }
  }, [wrongQuestions, subjectId]);

  // Sync fixed wrong questions counter and check badge
  useEffect(() => {
    localStorage.setItem('mln_fixed_wrong_count', String(fixedWrongCount));
    if (fixedWrongCount >= 5) {
      unlockBadge('fix_5_wrongs');
    }
  }, [fixedWrongCount, unlockBadge]);

  // Sync study answers to localStorage (namespaced per subject)
  useEffect(() => {
    localStorage.setItem(`mln_study_answers_${subjectId}`, JSON.stringify(studyAnswers));
    if (subjectId === 'mln111') {
      localStorage.setItem('mln_study_answers', JSON.stringify(studyAnswers));
    }
    const count = Object.keys(studyAnswers).length;
    if (count >= 100) {
      unlockBadge('century');
    }
  }, [studyAnswers, subjectId, unlockBadge]);

  // Handle switching subjects seamlessly
  const handleSubjectChange = (newSubId) => {
    if (newSubId === subjectId) return;
    playClickSound();

    if (mode === 'exam' && examStatus === 'active') {
      if (!window.confirm('Bạn đang trong bài thi. Chuyển môn học sẽ kết thúc bài thi hiện tại. Bạn có chắc muốn chuyển?')) {
        return;
      }
      setExamStatus('idle');
      setExamQuestions([]);
      setExamAnswers({});
    }

    setSubjectId(newSubId);
    localStorage.setItem('mln_current_subject', newSubId);

    // Reset navigation & filter state
    setSelectedChapter('all');
    setSelectedTopic('all');
    setOnlyBookmarked(false);
    setOnlyWrong(false);
    setOnlyDaiHoi(false);
    setSearchQuery('');
    setCurrentIndex(0);
    setShowExplanation(false);
    setTempMultiSelections([]);
    setQuizletIndex(0);
    setQuizletFlipped(false);
    setQuizletShuffled(false);
    setQuizletTempMulti({});
    setExpandedListIds(new Set());
    if (quizletAutoNextTimerRef.current) {
      clearTimeout(quizletAutoNextTimerRef.current);
      quizletAutoNextTimerRef.current = null;
    }

    // Load subject data from localStorage
    try {
      const bKey = `mln_bookmarks_${newSubId}`;
      const savedB = localStorage.getItem(bKey) || (newSubId === 'mln111' ? localStorage.getItem('mln_bookmarks') : null);
      setBookmarks(savedB ? new Set(JSON.parse(savedB)) : new Set());

      const wKey = `mln_wrong_questions_${newSubId}`;
      const savedW = localStorage.getItem(wKey) || (newSubId === 'mln111' ? localStorage.getItem('mln_wrong_questions') : null);
      setWrongQuestions(savedW ? new Set(JSON.parse(savedW)) : new Set());

      const aKey = `mln_study_answers_${newSubId}`;
      const savedA = localStorage.getItem(aKey) || (newSubId === 'mln111' ? localStorage.getItem('mln_study_answers') : null);
      setStudyAnswers(savedA ? JSON.parse(savedA) : {});
    } catch {
      setBookmarks(new Set());
      setWrongQuestions(new Set());
      setStudyAnswers({});
    }

    const targetSub = SUBJECTS[newSubId] || SUBJECTS[DEFAULT_SUBJECT_ID];
    triggerToast(`📚 ĐÃ CHUYỂN MÔN: ${targetSub.code}`, targetSub.name);
  };

  // Only depend on bookmarks / wrongQuestions when their respective filter is active
  const activeBookmarks = onlyBookmarked ? bookmarks : null;
  const activeWrongQuestions = onlyWrong ? wrongQuestions : null;

  // Filter and sort questions for Study Mode & Quizlet
  const filteredQuestions = useMemo(() => {
    let result = rawQuestions.filter((q) => {
      if (onlyDaiHoi && !(q.isDaiHoi || /(đại hội|đại hôi|đai hội)/i.test(q.question + ' ' + (q.explanation || '')))) return false;
      if (selectedChapter !== 'all' && q.chapter !== Number(selectedChapter)) return false;
      if (selectedTopic !== 'all' && q.topicId !== selectedTopic && q.subtopicId !== selectedTopic) return false;
      if (activeBookmarks && !activeBookmarks.has(q.id)) return false;
      if (activeWrongQuestions && !activeWrongQuestions.has(q.id)) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const inQuestion = q.question.toLowerCase().includes(query);
        const inId = q.id.toString() === query;
        const inOptions = q.options.some(o => o.text.toLowerCase().includes(query));
        if (!inQuestion && !inId && !inOptions) return false;
      }
      return true;
    });

    if (orderMode === 'logic') {
      result = [...result].sort((a, b) => {
        const chA = a.chapter || 0;
        const chB = b.chapter || 0;
        if (chA !== chB) return chA - chB;
        const ordA = a.logicalOrder !== undefined ? a.logicalOrder : a.id;
        const ordB = b.logicalOrder !== undefined ? b.logicalOrder : b.id;
        if (ordA !== ordB) return ordA - ordB;
        return a.id - b.id;
      });
    } else {
      result = [...result].sort((a, b) => a.id - b.id);
    }

    return result;
  }, [rawQuestions, selectedChapter, selectedTopic, activeBookmarks, activeWrongQuestions, onlyDaiHoi, searchQuery, orderMode]);

  // Handle Chapter filter change
  const handleChapterChange = (chapterId) => {
    setSelectedChapter(chapterId);
    setOnlyDaiHoi(false);
    setCurrentIndex(0);
    setShowExplanation(false);
    setQuizletIndex(0);
    if (!quizletAutoReveal) setQuizletFlipped(false);
    playClickSound();
    if (selectedTopic !== 'all') {
      const currentTopicObj = TOPICS.find((t) => t.id === selectedTopic);
      if (chapterId !== 'all' && currentTopicObj?.chapter !== chapterId) {
        setSelectedTopic('all');
      }
    }
  };

  // Handle Subtopic filter change
  const handleTopicChange = (topicId) => {
    setSelectedTopic(topicId);
    setOnlyDaiHoi(false);
    setCurrentIndex(0);
    setShowExplanation(false);
    setQuizletIndex(0);
    if (!quizletAutoReveal) setQuizletFlipped(false);
    playClickSound();
    if (topicId !== 'all') {
      const topicObj = TOPICS.find((t) => t.id === topicId);
      if (topicObj && topicObj.chapter && topicObj.chapter !== 'all') {
        setSelectedChapter(topicObj.chapter);
      }
    }
  };

  // Ensure currentIndex stays in bound when filters change
  const activeQuestionsCount = filteredQuestions.length;
  const safeCurrentIndex = activeQuestionsCount > 0 ? Math.min(currentIndex, activeQuestionsCount - 1) : 0;
  const currentQ = activeQuestionsCount > 0 ? filteredQuestions[safeCurrentIndex] : null;

  // Quizlet questions (supports deterministic seeded shuffle and filtering)
  const quizletQuestions = useMemo(() => {
    if (!quizletShuffled) {
      return filteredQuestions;
    }
    const list = [...filteredQuestions];
    list.sort((a, b) => {
      const wa = getQuestionShuffleWeight(a.id, quizletShuffleSeed);
      const wb = getQuestionShuffleWeight(b.id, quizletShuffleSeed);
      return wa !== wb ? wa - wb : a.id - b.id;
    });
    return list;
  }, [filteredQuestions, quizletShuffled, quizletShuffleSeed]);

  const safeQuizletIndex = quizletQuestions.length > 0 ? Math.min(quizletIndex, quizletQuestions.length - 1) : 0;
  const currentQuizletQ = quizletQuestions.length > 0 ? quizletQuestions[safeQuizletIndex] : null;

  const handleToggleShuffle = useCallback(() => {
    playClickSound();
    setQuizletShuffled((prev) => {
      const next = !prev;
      if (next) {
        setQuizletShuffleSeed((s) => ((Date.now() ^ Math.imul(s + 1, 0x9e3779b9)) >>> 0) || 1);
      }
      return next;
    });
    setQuizletIndex(0);
    if (!quizletAutoReveal) setQuizletFlipped(false);
  }, [quizletAutoReveal]);

  const handleCardClick = useCallback(() => {
    playClickSound();
    setQuizletFlipped((prev) => {
      const next = !prev;
      if (next) {
        addExp(3);
        unlockBadge('quizlet_study');
      }
      return next;
    });
  }, [addExp, unlockBadge]);

  // Quizlet Quick-Quiz Statistics for current filtered deck
  const quizletStats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    let wrong = 0;
    quizletQuestions.forEach((q) => {
      const ans = studyAnswers[q.id];
      if (ans) {
        answered++;
        if (ans.isCorrect) correct++;
        else wrong++;
      }
    });
    const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;
    return { total: quizletQuestions.length, answered, correct, wrong, accuracy };
  }, [quizletQuestions, studyAnswers]);

  const commitQuizletAnswer = useCallback((q, selectedList) => {
    if (quizletAutoNextTimerRef.current) {
      clearTimeout(quizletAutoNextTimerRef.current);
      quizletAutoNextTimerRef.current = null;
    }

    const isCorrect =
      selectedList.length === q.correctAnswers.length &&
      selectedList.every((k) => q.correctAnswers.includes(k));

    if (isCorrect) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      playComboSound(nextCombo);
      addExp(q.correctAnswers.length > 1 ? 15 : 10);
      unlockBadge('first_correct');
      if (nextCombo >= 3) unlockBadge('streak_3');
      if (nextCombo >= 7) unlockBadge('streak_7');
    } else {
      setCombo(0);
      playWrongSound();
      setWrongQuestions((prev) => {
        if (prev.has(q.id)) return prev;
        const next = new Set(prev);
        next.add(q.id);
        return next;
      });
    }

    setStudyAnswers((prev) => ({
      ...prev,
      [q.id]: {
        selected: selectedList,
        isCorrect
      }
    }));

    setQuizletTempMulti((prev) => {
      if (!prev[q.id]) return prev;
      const next = { ...prev };
      delete next[q.id];
      return next;
    });

    if (quizletAutoNext && isCorrect && quizletViewMode === 'quiz' && quizletQuizStyle === 'single') {
      quizletAutoNextTimerRef.current = setTimeout(() => {
        quizletAutoNextTimerRef.current = null;
        setQuizletIndex((prev) => Math.min(quizletQuestions.length - 1, prev + 1));
      }, 550);
    }
  }, [combo, addExp, unlockBadge, quizletAutoNext, quizletViewMode, quizletQuizStyle, quizletQuestions.length]);

  const handleSelectOptionQuizlet = useCallback((q, optionId) => {
    if (!q || studyAnswers[q.id]) return;
    const isMulti = q.correctAnswers.length > 1;

    if (isMulti) {
      const current = quizletTempMulti[q.id] || [];
      const nextSelected = current.includes(optionId)
        ? current.filter((k) => k !== optionId)
        : [...current, optionId].sort();

      if (nextSelected.length === q.correctAnswers.length) {
        commitQuizletAnswer(q, nextSelected);
      } else {
        playClickSound();
        setQuizletTempMulti((prev) => ({
          ...prev,
          [q.id]: nextSelected
        }));
      }
    } else {
      commitQuizletAnswer(q, [optionId]);
    }
  }, [studyAnswers, quizletTempMulti, commitQuizletAnswer]);

  const handleConfirmMultiQuizlet = useCallback((q) => {
    if (!q || studyAnswers[q.id]) return;
    const selected = quizletTempMulti[q.id] || [];
    if (selected.length === 0) return;
    commitQuizletAnswer(q, selected);
  }, [studyAnswers, quizletTempMulti, commitQuizletAnswer]);

  const handleResetQuizletQuestion = useCallback((qid) => {
    if (!qid) return;
    playClickSound();
    setStudyAnswers((prev) => {
      const next = { ...prev };
      delete next[qid];
      return next;
    });
    setQuizletTempMulti((prev) => {
      if (!prev[qid]) return prev;
      const next = { ...prev };
      delete next[qid];
      return next;
    });
  }, []);

  const handleResetFilteredQuizletAnswers = useCallback(() => {
    if (quizletQuestions.length === 0) return;
    playClickSound();
    if (quizletAutoNextTimerRef.current) {
      clearTimeout(quizletAutoNextTimerRef.current);
      quizletAutoNextTimerRef.current = null;
    }
    setStudyAnswers((prev) => {
      const next = { ...prev };
      quizletQuestions.forEach((q) => {
        delete next[q.id];
      });
      return next;
    });
    setQuizletTempMulti((prev) => {
      const next = { ...prev };
      quizletQuestions.forEach((q) => {
        delete next[q.id];
      });
      return next;
    });
    setQuizletIndex(0);
    triggerToast('🔄 ĐÃ LÀM MỚI BỘ ĐỀ', `Sẵn sàng làm lại ${quizletQuestions.length} câu hỏi trong mục hiện tại!`);
  }, [quizletQuestions, triggerToast]);

  // Toggle bookmark helper
  const toggleBookmark = (id) => {
    playClickSound();
    setBookmarks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Reset current question so user can re-attempt it (Keymap 'R')
  const handleResetCurrentQuestion = useCallback(() => {
    if (!currentQ) return;
    playClickSound();
    setStudyAnswers((prev) => {
      const next = { ...prev };
      delete next[currentQ.id];
      return next;
    });
    setTempMultiSelections([]);
    setShowExplanation(false);
  }, [currentQ]);

  // Reset answers for all wrong questions so user can re-attempt them cleanly
  const handleResetWrongAnswers = useCallback(() => {
    playClickSound();
    setStudyAnswers((prev) => {
      const next = { ...prev };
      wrongQuestions.forEach((qid) => {
        delete next[qid];
      });
      return next;
    });
    setTempMultiSelections([]);
    setShowExplanation(false);
    triggerToast('🔄 ĐÃ ĐẶT LẠI ĐÁP ÁN', 'Sẵn sàng làm lại toàn bộ câu sai từ đầu!');
  }, [wrongQuestions, triggerToast]);

  // Remove a specific question from wrong question bank (mastered)
  const handleRemoveFromWrong = useCallback((qid) => {
    playClickSound();
    setWrongQuestions((prev) => {
      const next = new Set(prev);
      next.delete(qid);
      return next;
    });
    setFixedWrongCount((prev) => prev + 1);
    addExp(15);
    triggerToast('⭐ ĐÃ KHẮC PHỤC CÂU SAI!', 'Đã gỡ câu hỏi khỏi danh sách làm sai (+15 EXP)');
  }, [addExp, triggerToast]);

  // Clear all wrong questions
  const handleClearAllWrong = useCallback(() => {
    if (window.confirm('Bạn có chắc muốn xóa toàn bộ câu hỏi khỏi danh sách câu sai không?')) {
      playClickSound();
      setWrongQuestions(new Set());
      setOnlyWrong(false);
      setCurrentIndex(0);
      triggerToast('🗑️ ĐÃ XÓA DANH SÁCH SAI', 'Danh sách câu hỏi làm sai đã được làm trống.');
    }
  }, [triggerToast]);

  // Submit & Calculate Exam Results
  const finishExam = useCallback(() => {
    setExamStatus('result');
    setShowSubmitConfirm(false);
    
    // Calculate score & record wrong questions
    let correctCount = 0;
    const newWrongs = [];
    examQuestions.forEach((q) => {
      const userSelected = examAnswers[q.id] || [];
      const isCorrect = 
        userSelected.length === q.correctAnswers.length &&
        userSelected.every(ans => q.correctAnswers.includes(ans));
      if (isCorrect) {
        correctCount++;
      } else {
        newWrongs.push(q.id);
      }
    });

    if (newWrongs.length > 0) {
      setWrongQuestions((prev) => {
        const next = new Set(prev);
        newWrongs.forEach((id) => next.add(id));
        return next;
      });
    }

    const scoreNum = Number(((correctCount / examQuestions.length) * 10).toFixed(1));
    let earned = 80;

    if (scoreNum >= 9.0) {
      earned = 350;
      unlockBadge('exam_rank_s');
      unlockBadge('exam_passed');
      playLevelUpSound();
      confetti({
        particleCount: 150,
        spread: 90,
        origin: { y: 0.5 }
      });
    } else if (scoreNum >= 8.0) {
      earned = 250;
      unlockBadge('exam_passed');
      playLevelUpSound();
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 }
      });
    } else if (scoreNum >= 7.0) {
      earned = 180;
      unlockBadge('exam_passed');
    } else if (scoreNum >= 5.0) {
      earned = 120;
    }

    setExamEarnedExp(earned);
    addExp(earned);
  }, [examQuestions, examAnswers, unlockBadge, addExp]);

  // Exam Timer Effect
  useEffect(() => {
    let timer = null;
    if (mode === 'exam' && examStatus === 'active') {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            finishExam();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [mode, examStatus, finishExam]);

  // Start new 60min Exam with 50 random questions
  const startExam = () => {
    playClickSound();
    const shuffled = [...rawQuestions].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 50);
    setExamQuestions(selected);
    setExamCurrentIndex(0);
    setExamAnswers({});
    setExamBookmarks(new Set());
    setTimeLeft(60 * 60);
    setExamStatus('active');
    setReviewMode(false);
  };

  // Handle study mode answer selection
  const handleSelectOptionStudy = useCallback((optionId) => {
    if (!currentQ) return;
    const isMulti = currentQ.correctAnswers.length > 1;

    if (isMulti) {
      playClickSound();
      setTempMultiSelections((prev) => {
        if (prev.includes(optionId)) return prev.filter((k) => k !== optionId);
        return [...prev, optionId].sort();
      });
    } else {
      // Single choice question: immediate commit
      const isCorrect = currentQ.correctAnswers.includes(optionId);
      if (isCorrect) {
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        playComboSound(nextCombo);
        addExp(10);
        unlockBadge('first_correct');
        if (nextCombo >= 3) unlockBadge('streak_3');
        if (nextCombo >= 7) unlockBadge('streak_7');
      } else {
        setCombo(0);
        playWrongSound();
        setWrongQuestions((prev) => {
          if (prev.has(currentQ.id)) return prev;
          const next = new Set(prev);
          next.add(currentQ.id);
          return next;
        });
      }

      setStudyAnswers((prev) => ({
        ...prev,
        [currentQ.id]: {
          selected: [optionId],
          isCorrect
        }
      }));
      setShowExplanation(true);
    }
  }, [currentQ, combo, addExp, unlockBadge]);

  // Submit multi-choice answer in study mode
  const handleConfirmMultiStudy = useCallback(() => {
    if (!currentQ || tempMultiSelections.length === 0) return;
    const isCorrect =
      tempMultiSelections.length === currentQ.correctAnswers.length &&
      tempMultiSelections.every(k => currentQ.correctAnswers.includes(k));

    if (isCorrect) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      playComboSound(nextCombo);
      addExp(15);
      unlockBadge('first_correct');
      if (nextCombo >= 3) unlockBadge('streak_3');
      if (nextCombo >= 7) unlockBadge('streak_7');
    } else {
      setCombo(0);
      playWrongSound();
      setWrongQuestions((prev) => {
        if (prev.has(currentQ.id)) return prev;
        const next = new Set(prev);
        next.add(currentQ.id);
        return next;
      });
    }

    setStudyAnswers((prev) => ({
      ...prev,
      [currentQ.id]: {
        selected: tempMultiSelections,
        isCorrect
      }
    }));
    setShowExplanation(true);
  }, [currentQ, tempMultiSelections, combo, addExp, unlockBadge]);

  // Handle exam option selection
  const handleSelectOptionExam = useCallback((optionId) => {
    const q = examQuestions[examCurrentIndex];
    if (!q) return;
    playClickSound();
    const isMulti = q.correctAnswers.length > 1;

    setExamAnswers((prev) => {
      const current = prev[q.id] || [];
      if (isMulti) {
        const next = current.includes(optionId)
          ? current.filter(k => k !== optionId)
          : [...current, optionId].sort();
        return { ...prev, [q.id]: next };
      } else {
        return { ...prev, [q.id]: [optionId] };
      }
    });
  }, [examQuestions, examCurrentIndex]);

  // Sound Mute Toggle
  const toggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    setAudioMuted(nextMuted);
    if (!nextMuted) {
      playCorrectSound();
    }
  };

  // Keyboard EventListeners
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        return;
      }

      const key = e.key.toUpperCase();

      // Navigation shortcuts
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'j' || e.key === ',' || e.key === '<') {
        playClickSound();
        if (mode === 'study') {
          setCurrentIndex((prev) => Math.max(0, prev - 1));
          setShowExplanation(false);
        } else if (mode === 'quizlet') {
          setQuizletIndex((prev) => Math.max(0, prev - 1));
          if (!quizletAutoReveal) setQuizletFlipped(false);
        } else if (mode === 'exam' && examStatus === 'active') {
          setExamCurrentIndex((prev) => Math.max(0, prev - 1));
        }
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'k' || e.key === '.' || e.key === '>') {
        playClickSound();
        if (mode === 'study') {
          setCurrentIndex((prev) => Math.min(filteredQuestions.length - 1, prev + 1));
          setShowExplanation(false);
        } else if (mode === 'quizlet') {
          setQuizletIndex((prev) => Math.min(quizletQuestions.length - 1, prev + 1));
          if (!quizletAutoReveal) setQuizletFlipped(false);
        } else if (mode === 'exam' && examStatus === 'active') {
          setExamCurrentIndex((prev) => Math.min(examQuestions.length - 1, prev + 1));
        }
      }
      // Toggle Bookmark: 'M'
      else if (key === 'M') {
        if (mode === 'study' && currentQ) {
          toggleBookmark(currentQ.id);
        } else if (mode === 'quizlet' && currentQuizletQ) {
          toggleBookmark(currentQuizletQ.id);
        } else if (mode === 'exam' && examQuestions[examCurrentIndex]) {
          const qid = examQuestions[examCurrentIndex].id;
          playClickSound();
          setExamBookmarks((prev) => {
            const next = new Set(prev);
            if (next.has(qid)) next.delete(qid);
            else next.add(qid);
            return next;
          });
        }
      }
      // Toggle Explanation / Flip Flashcard: Space or Enter
      else if (e.key === ' ' || (mode === 'quizlet' && e.key === 'Enter')) {
        e.preventDefault();
        if (mode === 'quizlet' && quizletViewMode === 'card') {
          handleCardClick();
        } else if (mode === 'study') {
          setShowExplanation((prev) => !prev);
        }
      }
      // Shuffle Quizlet cards: 'S'
      else if (key === 'S' && mode === 'quizlet') {
        handleToggleShuffle();
      }
      // Toggle Order Mode (Logic vs Src): 'O'
      else if (key === 'O') {
        playClickSound();
        setOrderMode((prev) => (prev === 'logic' ? 'src' : 'logic'));
        setCurrentIndex(0);
        setQuizletIndex(0);
        if (!quizletAutoReveal) setQuizletFlipped(false);
      }
      // Options shortcuts: 1-4 or A-D
      else if (['1', '2', '3', '4', 'A', 'B', 'C', 'D'].includes(key)) {
        const keyMap = { '1': 'A', '2': 'B', '3': 'C', '4': 'D', 'A': 'A', 'B': 'B', 'C': 'C', 'D': 'D' };
        const optLetter = keyMap[key];
        if (mode === 'study' && currentQ) {
          const exists = currentQ.options.some(o => o.id === optLetter);
          if (exists) handleSelectOptionStudy(optLetter);
        } else if (mode === 'quizlet' && currentQuizletQ && (quizletViewMode === 'quiz' || quizletViewMode === 'card')) {
          const exists = currentQuizletQ.options.some(o => o.id === optLetter);
          if (exists) handleSelectOptionQuizlet(currentQuizletQ, optLetter);
        } else if (mode === 'exam' && examStatus === 'active' && examQuestions[examCurrentIndex]) {
          const q = examQuestions[examCurrentIndex];
          const exists = q.options.some(o => o.id === optLetter);
          if (exists) handleSelectOptionExam(optLetter);
        }
      }
      // Reset current question: 'R' (in study or quizlet mode)
      else if (key === 'R') {
        if (mode === 'study' && currentQ) {
          handleResetCurrentQuestion();
        } else if (mode === 'quizlet' && currentQuizletQ) {
          handleResetQuizletQuestion(currentQuizletQ.id);
        }
      }
      // Help Modal: '?'
      else if (e.key === '?') {
        setShowShortcutsModal(prev => !prev);
      }
      // Escape
      else if (e.key === 'Escape') {
        setShowShortcutsModal(false);
        setShowSubmitConfirm(false);
        setShowBadgesModal(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, examStatus, currentQ, currentQuizletQ, filteredQuestions.length, quizletQuestions.length, examQuestions, examCurrentIndex, handleSelectOptionStudy, handleSelectOptionQuizlet, handleSelectOptionExam, handleCardClick, handleToggleShuffle, handleResetCurrentQuestion, handleResetQuizletQuestion, quizletAutoReveal, quizletViewMode, orderMode]);

  // Jump to specific question
  const handleJumpSubmit = (e) => {
    e.preventDefault();
    const num = parseInt(jumpInput, 10);
    if (!isNaN(num)) {
      if (mode === 'quizlet') {
        const idx = quizletQuestions.findIndex(q => q.id === num);
        if (idx !== -1) {
          setQuizletIndex(idx);
          if (!quizletAutoReveal) setQuizletFlipped(false);
          setJumpInput('');
          playClickSound();
        } else {
          alert(`Không tìm thấy Câu ${num} trong bộ lọc hiện tại!`);
        }
      } else {
        const idx = filteredQuestions.findIndex(q => q.id === num);
        if (idx !== -1) {
          setCurrentIndex(idx);
          setShowExplanation(false);
          setJumpInput('');
          playClickSound();
        } else {
          alert(`Không tìm thấy Câu ${num} trong bộ lọc hiện tại!`);
        }
      }
    }
  };

  // Study statistics
  const studyStats = useMemo(() => {
    let answeredCount = 0;
    let correctCount = 0;
    let wrongCount = 0;

    Object.values(studyAnswers).forEach((ans) => {
      answeredCount++;
      if (ans.isCorrect) correctCount++;
      else wrongCount++;
    });

    const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
    return { answeredCount, correctCount, wrongCount, accuracy };
  }, [studyAnswers]);

  // Exam statistics
  const examStats = useMemo(() => {
    if (examQuestions.length === 0) return { correct: 0, total: 50, score: '0.0' };
    let correct = 0;
    examQuestions.forEach((q) => {
      const userSelected = examAnswers[q.id] || [];
      const isCorrect =
        userSelected.length === q.correctAnswers.length &&
        userSelected.every(ans => q.correctAnswers.includes(ans));
      if (isCorrect) correct++;
    });
    const score = ((correct / examQuestions.length) * 10).toFixed(1);
    return { correct, total: examQuestions.length, score };
  }, [examQuestions, examAnswers]);

  // Exam Rank Evaluation
  const examRankInfo = useMemo(() => {
    const s = Number(examStats.score);
    if (currentSubject.rankTitles) {
      if (s >= 9.0) return { rank: 'S', title: currentSubject.rankTitles.S, class: 'rank-s' };
      if (s >= 8.0) return { rank: 'A', title: currentSubject.rankTitles.A, class: 'rank-a' };
      if (s >= 6.5) return { rank: 'B', title: currentSubject.rankTitles.B, class: 'rank-b' };
      if (s >= 5.0) return { rank: 'C', title: currentSubject.rankTitles.C || 'Đạt Chuẩn Cần Cố Gắng', class: 'rank-c' };
      return { rank: 'D', title: currentSubject.rankTitles.D || 'Cần Ôn Luyện Lại', class: 'rank-d' };
    }
    const isMln122 = currentSubject.id === 'mln122';
    const isMss301 = currentSubject.id === 'mss301';
    if (s >= 9.0) {
      return {
        rank: 'S',
        title: isMss301 ? 'Kiến Trúc Sư Cloud Xuất Chúng' : isMln122 ? 'Đại Kinh Tế Gia Xuất Chúng' : 'Đại Triết Gia Xuất Chúng',
        class: 'rank-s'
      };
    }
    if (s >= 8.0) {
      return {
        rank: 'A',
        title: isMss301 ? 'Chuyên Gia Microservices' : isMln122 ? 'Bậc Thầy Lý Luận Kinh Tế' : 'Bậc Thầy Lý Luận',
        class: 'rank-a'
      };
    }
    if (s >= 6.5) {
      return {
        rank: 'B',
        title: isMss301 ? 'Kỹ Sư Spring Cloud Tiềm Năng' : isMln122 ? 'Nhà Phân Tích Tiềm Năng' : 'Nhà Duy Vật Tiềm Năng',
        class: 'rank-b'
      };
    }
    if (s >= 5.0) return { rank: 'C', title: 'Đạt Chuẩn Cần Cố Gắng', class: 'rank-c' };
    return { rank: 'D', title: 'Cần Ôn Luyện Lại', class: 'rank-d' };
  }, [examStats.score, currentSubject]);

  // Format seconds to mm:ss
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="app-container">
      {/* Top Header with Gamified Player HUD */}
      <header className="app-header">
        <div className="header-inner">
          <div className="brand-wrapper">
            <div className="brand-icon">
              <GraduationCap size={24} />
            </div>
            <div>
              <div className="brand-title">
                {currentSubject.name.toUpperCase()}
                <span className="brand-badge">{currentSubject.code}</span>
              </div>
              <div className="brand-subtitle">{currentSubject.questions.length} Câu Trắc Nghiệm Chuẩn & {currentSubject.sourceLabel || (currentSubject.id === 'mdt' ? 'Tài Liệu Razavi' : 'Giáo Trình 2021')}</div>
            </div>
          </div>

          {/* Subject Switcher */}
          <div className="subject-switcher">
            <select
              className="subject-select"
              aria-label="Chọn khóa học"
              title="Chọn môn học / khóa học"
              value={subjectId}
              onChange={(e) => handleSubjectChange(e.target.value)}
            >
              {Object.values(SUBJECTS).map((sub) => (
                <option key={sub.id} value={sub.id}>
                  [{sub.code}] {sub.shortName} — {sub.questions.length} câu
                </option>
              ))}
            </select>
          </div>

          {/* Gamified Player HUD */}
          <div className="player-hud">
            {/* Level Pill */}
            <div
              className="hud-level-chip"
              onClick={() => setShowBadgesModal(true)}
              title="Nhấn để xem Thành tựu & Huy hiệu"
            >
              <Crown size={15} />
              <span>{getLevelTitle(level, currentSubject.levelTitles)}</span>
              <span className="hud-level-num">Lv.{level}</span>
            </div>

            {/* EXP Progress Box */}
            <div className="hud-exp-box" title={`Tổng EXP: ${exp} điểm`}>
              <div className="hud-exp-text">
                <span>EXP</span>
                <span>{expInLevel}/100</span>
              </div>
              <div className="hud-exp-bar">
                <div
                  className="hud-exp-fill"
                  style={{ width: `${expInLevel}%` }}
                />
              </div>
            </div>

            {/* Streak Flame */}
            <div className="hud-streak-chip" title="Chuỗi ngày học liên tục">
              <Flame size={15} />
              <span>{streak} ngày</span>
            </div>
          </div>

          {/* Navigation Mode Switcher */}
          <div className="nav-modes">
            <button
              className={`mode-btn ${mode === 'study' ? 'active' : ''}`}
              onClick={() => {
                setMode('study');
                setShowExplanation(false);
                playClickSound();
              }}
            >
              <BookOpen size={16} />
              Học Tập ({rawQuestions.length} Câu)
            </button>
            <button
              className={`mode-btn ${mode === 'quizlet' ? 'active' : ''}`}
              onClick={() => {
                setMode('quizlet');
                if (!quizletAutoReveal) setQuizletFlipped(false);
                playClickSound();
              }}
            >
              <Layers size={16} />
              Quizlet ({rawQuestions.length} Thẻ)
            </button>
            <button
              className={`mode-btn ${mode === 'exam' ? 'active' : ''}`}
              onClick={() => {
                setMode('exam');
                playClickSound();
              }}
            >
              <Clock size={16} />
              Thi Thử 60P
            </button>
          </div>

          {/* Header Controls */}
          <div className="header-actions">
            {/* Audio Toggle */}
            <button
              className="icon-btn"
              title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              onClick={toggleSound}
            >
              {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>

            {/* Badges Modal Trigger */}
            <button
              className="icon-btn"
              title="Huy hiệu & Thành tựu"
              onClick={() => {
                setShowBadgesModal(true);
                playClickSound();
              }}
            >
              <Trophy size={18} color="#f59e0b" />
            </button>

            {/* Keyboard Shortcuts */}
            <button
              className="icon-btn btn-keyboard-shortcut"
              title="Phím tắt & Hướng dẫn (?)"
              onClick={() => {
                setShowShortcutsModal(true);
                playClickSound();
              }}
            >
              <Keyboard size={18} />
            </button>

            {/* Theme Toggle */}
            <button
              className="icon-btn"
              title={theme === 'dark' ? 'Chuyển sang Giao diện Sáng' : 'Chuyển sang Giao diện Tối'}
              onClick={() => {
                setTheme(theme === 'dark' ? 'light' : 'dark');
                playClickSound();
              }}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Body Content */}
      <main className="main-wrapper">
        {mode !== 'exam' ? (
          /* =========================================================================
             STUDY MODE (598 QUESTIONS)
             ========================================================================= */
          <>
            {/* Filter Bar */}
            <div className="filter-bar">
              <div className="filter-row-top">
                {/* Chapter Dropdown + Filter Pills */}
                <div className="chapter-pills">
                  <select
                    className="chapter-select"
                    aria-label="Chọn chương"
                    title="Chọn chương học"
                    value={selectedChapter}
                    onChange={(e) => handleChapterChange(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                  >
                    {CHAPTERS.map((ch) => {
                      const count = ch.id === 'all'
                        ? rawQuestions.length
                        : rawQuestions.filter(q => q.chapter === ch.id).length;
                      return (
                        <option key={ch.id} value={ch.id}>
                          {ch.id === 'all' ? `Tất cả các chương (${count} câu)` : `${ch.title} (${count} câu)`}
                        </option>
                      );
                    })}
                  </select>

                  {/* Bookmark Filter Pill */}
                  <button
                    className={`pill-btn ${onlyBookmarked ? 'active' : ''}`}
                    onClick={() => {
                      const next = !onlyBookmarked;
                      setOnlyBookmarked(next);
                      if (next) {
                        setOnlyWrong(false);
                        setOnlyDaiHoi(false);
                      }
                      setCurrentIndex(0);
                      playClickSound();
                    }}
                    style={{
                      borderColor: onlyBookmarked ? 'var(--bookmark)' : undefined,
                      backgroundColor: onlyBookmarked ? 'var(--bookmark)' : undefined,
                      color: onlyBookmarked ? '#000000' : undefined
                    }}
                  >
                    <Bookmark size={14} fill={onlyBookmarked ? 'currentColor' : 'none'} />
                    Đã đánh dấu
                    <span className="pill-count">{bookmarks.size}</span>
                  </button>

                  {/* Wrong Questions Filter Pill */}
                  <button
                    className={`pill-btn ${onlyWrong ? 'active' : ''}`}
                    onClick={() => {
                      const next = !onlyWrong;
                      setOnlyWrong(next);
                      if (next) {
                        setOnlyBookmarked(false);
                        setOnlyDaiHoi(false);
                      }
                      setCurrentIndex(0);
                      playClickSound();
                    }}
                    style={{
                      borderColor: onlyWrong ? 'var(--error)' : undefined,
                      backgroundColor: onlyWrong ? 'var(--error)' : undefined,
                      color: onlyWrong ? '#ffffff' : undefined
                    }}
                    title="Lọc các câu hỏi đã trả lời sai để luyện tập lại"
                  >
                    <AlertCircle size={14} />
                    Câu làm sai
                    <span
                      className="pill-count"
                      style={{
                        backgroundColor: onlyWrong ? 'rgba(0,0,0,0.25)' : undefined,
                        color: onlyWrong ? '#ffffff' : undefined
                      }}
                    >
                      {wrongQuestions.size}
                    </span>
                  </button>

                  {/* Dai Hoi Dang Filter Pill */}
                  {daiHoiCount > 0 && (
                    <button
                      type="button"
                      className={`pill-btn pill-btn-daihoi ${onlyDaiHoi ? 'active' : ''}`}
                      onClick={() => {
                        const next = !onlyDaiHoi;
                        setOnlyDaiHoi(next);
                        if (next) {
                          setOnlyBookmarked(false);
                          setOnlyWrong(false);
                          setSelectedChapter('all');
                          setSelectedTopic('all');
                        }
                        setCurrentIndex(0);
                        setQuizletIndex(0);
                        if (!quizletAutoReveal) setQuizletFlipped(false);
                        playClickSound();
                      }}
                      style={{
                        borderColor: onlyDaiHoi ? '#ef4444' : undefined,
                        backgroundColor: onlyDaiHoi ? '#ef4444' : undefined,
                        color: onlyDaiHoi ? '#ffffff' : undefined,
                        fontWeight: 700
                      }}
                      title="Lọc chuyên đề trọng tâm: Các câu hỏi về các kỳ Đại Hội Đảng (Đại hội VI, IX, X, XII...)"
                    >
                      <Landmark size={14} />
                      Đại Hội Đảng
                      <span
                        className="pill-count"
                        style={{
                          backgroundColor: onlyDaiHoi ? 'rgba(0,0,0,0.25)' : undefined,
                          color: onlyDaiHoi ? '#ffffff' : undefined
                        }}
                      >
                        {daiHoiCount}
                      </span>
                    </button>
                  )}

                  {/* Order Mode Toggle Button */}
                  <button
                    type="button"
                    className={`pill-btn ${orderMode === 'logic' ? 'active' : ''}`}
                    onClick={() => {
                      playClickSound();
                      setOrderMode((prev) => (prev === 'logic' ? 'src' : 'logic'));
                      setCurrentIndex(0);
                      setQuizletIndex(0);
                      if (!quizletAutoReveal) setQuizletFlipped(false);
                    }}
                    title="Chuyển đổi thứ tự: Mạch Logic kiến thức (khuyên dùng) vs Thứ tự gốc file src (Phím O)"
                    style={{
                      borderColor: orderMode === 'logic' ? '#a855f7' : undefined,
                      backgroundColor: orderMode === 'logic' ? 'rgba(168, 85, 247, 0.15)' : undefined,
                      color: orderMode === 'logic' ? (theme === 'dark' ? '#e9d5ff' : '#7e22ce') : undefined,
                      fontWeight: 700
                    }}
                  >
                    <Sparkles size={14} />
                    {orderMode === 'logic' ? 'Mạch Logic 🧠' : 'Thứ tự Gốc (src)'}
                    <span className="kbd-badge" style={{ marginLeft: '0.2rem' }}>O</span>
                  </button>
                </div>

                {/* Subtopic Dropdown with Grouping */}
                <select
                  className="topic-select"
                  value={selectedTopic}
                  onChange={(e) => handleTopicChange(e.target.value)}
                >
                  {selectedChapter === 'all' ? (
                    <>
                      <option value="all">Tất cả đề mục ({rawQuestions.length} câu)</option>
                      {CHAPTERS.filter((ch) => ch.id !== 'all').map((ch) => (
                        <optgroup key={ch.id} label={`── ${ch.title} ──`}>
                          {TOPICS.filter((t) => t.chapter === ch.id).map((top) => {
                            const cnt = rawQuestions.filter((q) => q.topicId === top.id || q.subtopicId === top.id).length;
                            return (
                              <option key={top.id} value={top.id}>
                                {top.title} ({cnt} câu)
                              </option>
                            );
                          })}
                        </optgroup>
                      ))}
                    </>
                  ) : (
                    <>
                      <option value="all">
                        Tất cả đề mục {CHAPTERS.find(c => c.id === selectedChapter)?.short || `Chương ${selectedChapter}`} ({rawQuestions.filter((q) => q.chapter === selectedChapter).length} câu)
                      </option>
                      {TOPICS.filter((t) => t.chapter === selectedChapter).map((top) => {
                        const cnt = rawQuestions.filter((q) => q.topicId === top.id || q.subtopicId === top.id).length;
                        return (
                          <option key={top.id} value={top.id}>
                            {top.title} ({cnt} câu)
                          </option>
                        );
                      })}
                    </>
                  )}
                </select>
              </div>

              {/* Search & Jump Row */}
              <div className="filter-row-search">
                <div className="search-box">
                  <Search size={16} className="search-icon" />
                  <input
                    type="text"
                    className="search-input"
                    placeholder={currentSubject.searchPlaceholder}
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentIndex(0);
                    }}
                  />
                </div>

                {/* Jump to question */}
                <form onSubmit={handleJumpSubmit} className="jump-box">
                  <span style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>Tới câu:</span>
                  <input
                    type="number"
                    min="1"
                    max={rawQuestions.length}
                    className="jump-input"
                    placeholder={`1-${rawQuestions.length}`}
                    value={jumpInput}
                    onChange={(e) => setJumpInput(e.target.value)}
                  />
                  <button type="submit" className="pill-btn" style={{ padding: '0.5rem 0.8rem' }}>
                    Nhảy
                  </button>
                  <button
                    type="button"
                    className="pill-btn mobile-matrix-trigger-btn"
                    onClick={() => {
                      playClickSound();
                      setShowMobileMatrixModal(true);
                    }}
                    title={`Mở ma trận ${rawQuestions.length} câu hỏi`}
                  >
                    <BookOpen size={14} />
                    Ma trận ({filteredQuestions.length})
                  </button>
                </form>
              </div>
            </div>

            {/* Study Layout: Question Card (Left) & Sidebar (Right) */}
            {filteredQuestions.length === 0 ? (
              onlyWrong ? (
                <div className="empty-wrong-card">
                  <ShieldCheck size={56} color="var(--success)" style={{ margin: '0 auto 1rem' }} />
                  <h3>Tuyệt Vời! Không Có Câu Hỏi Làm Sai Nào</h3>
                  <p>
                    Bạn chưa có câu hỏi nào bị làm sai hoặc đã khắc phục thành công tất cả các câu sai trước đó.
                  </p>
                  <button
                    className="pill-btn"
                    style={{
                      margin: '1.25rem auto 0',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.65rem 1.4rem'
                    }}
                    onClick={() => {
                      setOnlyWrong(false);
                      setCurrentIndex(0);
                      playClickSound();
                    }}
                  >
                    <RotateCcw size={15} /> Quay lại ngân hàng {rawQuestions.length} câu
                  </button>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--text-muted)' }}>
                  <AlertCircle size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                  <h3>Không tìm thấy câu hỏi phù hợp</h3>
                  <p>Vui lòng thử bỏ chọn các bộ lọc hoặc tìm kiếm bằng từ khóa khác.</p>
                  <button
                    className="pill-btn"
                    style={{
                      margin: '1.25rem auto 0',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.6rem 1.25rem'
                    }}
                    onClick={() => {
                      setSelectedChapter('all');
                      setSelectedTopic('all');
                      setOnlyBookmarked(false);
                      setOnlyWrong(false);
                      setOnlyDaiHoi(false);
                      setSearchQuery('');
                    }}
                  >
                    <RotateCcw size={15} /> Đặt lại tất cả bộ lọc
                  </button>
                </div>
              )
            ) : mode === 'quizlet' ? (
              /* =========================================================================
                 QUIZLET FLASHCARD / LIST VIEW MODE
                 ========================================================================= */
              <div className="quizlet-view-container">
                {/* Quizlet Toolbar */}
                <div className="quizlet-toolbar">
                  <div className="quizlet-toolbar-left">
                    <div className="quizlet-counter-badge">
                      <Layers size={15} color="var(--primary)" />
                      <span>Thẻ <strong>{safeQuizletIndex + 1}</strong> / {quizletQuestions.length}</span>
                    </div>

                    <div className="quizlet-view-pills">
                      <button
                        type="button"
                        className={`pill-view-btn ${quizletViewMode === 'card' ? 'active' : ''}`}
                        onClick={() => {
                          setQuizletViewMode('card');
                          playClickSound();
                        }}
                        title="Chế độ lật thẻ từng câu (Quizlet Flashcard)"
                      >
                        <Layers size={14} /> Thẻ Lật
                      </button>
                      <button
                        type="button"
                        className={`pill-view-btn ${quizletViewMode === 'quiz' ? 'active' : ''}`}
                        onClick={() => {
                          setQuizletViewMode('quiz');
                          playClickSound();
                        }}
                        title="Chế độ Làm Đề Nhanh trực tiếp trong Quizlet (chọn A/B/C/D, chấm ngay)"
                      >
                        <Zap size={14} /> Làm Đề Nhanh
                      </button>
                      <button
                        type="button"
                        className={`pill-view-btn ${quizletViewMode === 'list' ? 'active' : ''}`}
                        onClick={() => {
                          setQuizletViewMode('list');
                          playClickSound();
                        }}
                        title="Chế độ xem toàn bộ danh sách câu hỏi"
                      >
                        <BookOpen size={14} /> Danh Sách
                      </button>
                    </div>
                  </div>

                  <div className="quizlet-toolbar-right">
                    {/* Order Mode Toggle in Quizlet */}
                    <button
                      type="button"
                      className={`quizlet-tool-btn ${orderMode === 'logic' ? 'active logic-active' : ''}`}
                      onClick={() => {
                        playClickSound();
                        setOrderMode((prev) => (prev === 'logic' ? 'src' : 'logic'));
                        setQuizletIndex(0);
                        if (!quizletAutoReveal) setQuizletFlipped(false);
                      }}
                      title="Chuyển đổi thứ tự: Mạch Logic kiến thức sư phạm (khuyên dùng) vs Thứ tự gốc file src (Phím O)"
                    >
                      <Sparkles size={14} />
                      <span>{orderMode === 'logic' ? 'Mạch Logic: BẬT 🧠' : 'Thứ tự: Gốc (src) 📄'}</span>
                      <span className="kbd-badge">O</span>
                    </button>

                    <button
                      type="button"
                      className={`quizlet-tool-btn ${quizletShuffled ? 'active' : ''}`}
                      onClick={handleToggleShuffle}
                      title="Trộn ngẫu nhiên thứ tự thẻ (Phím S)"
                    >
                      <Shuffle size={14} />
                      <span>Trộn thẻ {quizletShuffled ? '• Bật' : ''}</span>
                    </button>

                    {quizletViewMode === 'quiz' ? (
                      <>
                        <button
                          type="button"
                          className={`quizlet-tool-btn ${quizletQuizStyle === 'scroll' ? 'active' : ''}`}
                          onClick={() => {
                            playClickSound();
                            setQuizletQuizStyle((prev) => (prev === 'single' ? 'scroll' : 'single'));
                          }}
                          title="Chuyển giữa Làm từng câu + Ma trận và Làm cuộn dọc toàn bộ đề"
                        >
                          <BookOpen size={14} />
                          <span>{quizletQuizStyle === 'scroll' ? 'Kiểu: Cuộn dọc' : 'Kiểu: Từng câu + Ma trận'}</span>
                        </button>

                        {quizletQuizStyle === 'single' && (
                          <button
                            type="button"
                            className={`quizlet-tool-btn ${quizletAutoNext ? 'active' : ''}`}
                            onClick={() => {
                              playClickSound();
                              setQuizletAutoNext((prev) => !prev);
                            }}
                            title="Tự động nhảy sang câu tiếp theo sau khi chọn đúng"
                          >
                            <Zap size={14} />
                            <span>Tự qua câu {quizletAutoNext ? '• BẬT' : ''}</span>
                          </button>
                        )}

                        <button
                          type="button"
                          className="quizlet-tool-btn"
                          onClick={handleResetFilteredQuizletAnswers}
                          title="Xóa đáp án đã chọn trong mục đang lọc để làm lại nhanh"
                        >
                          <RotateCcw size={14} />
                          <span>Làm lại mục này</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className={`quizlet-tool-btn ${quizletAutoReveal ? 'active' : ''}`}
                        onClick={() => {
                          setQuizletAutoReveal(prev => !prev);
                          if (!quizletAutoReveal) {
                            setQuizletFlipped(true);
                          }
                          playClickSound();
                        }}
                        title="Khi bật: Luôn hiện đáp án ngay mà không cần bấm lật thẻ"
                      >
                        {quizletAutoReveal ? <Eye size={14} /> : <EyeOff size={14} />}
                        <span>{quizletAutoReveal ? 'Luôn hiện đáp án: BẬT' : 'Bấm để hiện đáp án'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Dai Hoi Dang Cheat-Sheet Guide Banner in Quizlet */}
                {onlyDaiHoi && (
                  <div className="daihoi-guide-banner">
                    <div className="daihoi-guide-header">
                      <div className="daihoi-guide-title">
                        <Landmark size={20} color="#dc2626" />
                        <span>SỔ TAY GHI NHỚ MỐC ĐẠI HỘI ĐẢNG (TRỌNG TÂM ÔN THI)</span>
                      </div>
                      <span className="daihoi-guide-count">{filteredQuestions.length} câu hỏi Đại hội</span>
                    </div>
                    <div className="daihoi-timeline-grid">
                      <div className="daihoi-timeline-card">
                        <div className="daihoi-tag">ĐẠI HỘI VI (12/1986)</div>
                        <div className="daihoi-desc">Khởi xướng đường lối <strong>Đổi mới toàn diện</strong>; đổi mới cơ chế quản lý kinh tế, xóa bao cấp, phát triển kinh tế nhiều thành phần.</div>
                      </div>
                      <div className="daihoi-timeline-card">
                        <div className="daihoi-tag highlight">ĐẠI HỘI IX (4/2001) ★</div>
                        <div className="daihoi-desc">Lần đầu tiên <strong>chính thức xác định KTTT định hướng XHCN là mô hình kinh tế tổng quát</strong>; KH&CN và kinh tế tri thức có bước tiến nhảy vọt.</div>
                      </div>
                      <div className="daihoi-timeline-card">
                        <div className="daihoi-tag">ĐẠI HỘI X (4/2006)</div>
                        <div className="daihoi-desc">Mục tiêu đẩy mạnh <strong>CNH, HĐH gắn với kinh tế tri thức</strong>; hoàn thiện thể chế KTTT định hướng XHCN.</div>
                      </div>
                      <div className="daihoi-timeline-card">
                        <div className="daihoi-tag">ĐẠI HỘI XII (1/2016)</div>
                        <div className="daihoi-desc">Bài học cốt lõi <strong>"Dân là gốc"</strong>; kinh tế tư nhân là một động lực quan trọng của nền kinh tế.</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* View Mode 1: Flashcard Card Mode */}
                {quizletViewMode === 'card' ? (
                  currentQuizletQ && (() => {
                    const isCardRevealed = quizletAutoReveal || quizletFlipped;
                    const isBookmarked = bookmarks.has(currentQuizletQ.id);
                    const isMulti = currentQuizletQ.correctAnswers.length > 1;

                    return (
                      <div className="quizlet-card-container">
                        {/* Progress bar */}
                        <div className="quizlet-progress-track">
                          <div
                            className="quizlet-progress-fill"
                            style={{ width: `${((safeQuizletIndex + 1) / quizletQuestions.length) * 100}%` }}
                          />
                        </div>

                        {/* Flashcard with click to reveal */}
                        <div
                          className={`quizlet-flashcard ${isCardRevealed ? 'is-revealed' : ''}`}
                          onClick={handleCardClick}
                          onTouchStart={handleTouchStart}
                          onTouchEnd={handleTouchEnd}
                        >
                          {/* Top Meta info */}
                          <div className="card-top">
                            <div className="meta-tags">
                              <span className="tag-chapter">{currentQuizletQ.chapterTitle.split(':')[0]}</span>
                              <span className="tag-topic">{currentQuizletQ.topicTitle.split('(')[0]}</span>
                              <span className="tag-topic" style={{ opacity: 0.8 }}>{currentQuizletQ.pageReference}</span>
                              
                              {isCardRevealed ? (
                                <span className="quizlet-state-tag revealed">
                                  <CheckCircle2 size={12} /> Đã hiện đáp án
                                </span>
                              ) : (
                                <span className="quizlet-state-tag question">
                                  <HelpCircle size={12} /> Mặt trước: Câu hỏi
                                </span>
                              )}

                              {currentQuizletQ.subtopicBadge && (
                                <span
                                  className="tag-subtopic-badge"
                                  title={currentQuizletQ.subtopicTitle}
                                >
                                  <Sparkles size={11} /> {currentQuizletQ.subtopicBadge}
                                </span>
                              )}

                              {(currentQuizletQ.isDaiHoi || currentQuizletQ.daiHoiTag) && (
                                <span
                                  className="tag-daihoi-badge"
                                  title={currentQuizletQ.daiHoiNote || 'Câu hỏi chuyên đề Đại Hội Đảng'}
                                >
                                  <Landmark size={12} /> {currentQuizletQ.daiHoiTag || 'Đại Hội Đảng'}
                                </span>
                              )}

                              {isMulti && (
                                <span
                                  className="tag-chapter"
                                  style={{
                                    background: 'var(--warning-bg)',
                                    color: '#d97706',
                                    borderColor: 'var(--warning-border)',
                                    fontWeight: 700
                                  }}
                                >
                                  Chọn nhiều đáp án ({currentQuizletQ.correctAnswers.length})
                                </span>
                              )}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                              <button
                                type="button"
                                className={`btn-bookmark ${isBookmarked ? 'bookmarked' : ''}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleBookmark(currentQuizletQ.id);
                                }}
                                title="Đánh dấu thẻ này (Phím M)"
                              >
                                <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
                                {isBookmarked ? 'Đã ghim' : 'Đánh dấu'}
                                <span className="kbd-badge">M</span>
                              </button>
                            </div>
                          </div>

                          {/* Question Text */}
                          <div className="quizlet-question-header">
                            <div className="question-num">
                              <Zap size={15} color="var(--primary)" />
                              <span>CÂU HỎI #{currentQuizletQ.id} / {rawQuestions.length}</span>
                              {orderMode === 'logic' && currentQuizletQ.logicalOrder && (
                                <span className="quizlet-logic-step-pill">
                                  <Sparkles size={12} /> Bước {currentQuizletQ.logicalOrder}
                                </span>
                              )}
                            </div>
                            <h2 className="quizlet-question-title">{currentQuizletQ.question}</h2>
                            {isMulti && (
                              <div className="quizlet-multi-note">
                                📝 <strong>Lưu ý:</strong> Câu hỏi này <strong>chọn nhiều đáp án đúng</strong> ({currentQuizletQ.correctAnswers.length} đáp án)
                              </div>
                            )}
                          </div>

                          {/* Extra Notes if any */}
                          {currentQuizletQ.extraNotes && currentQuizletQ.extraNotes.length > 0 && (
                            <div className="extra-notes-box" style={{ marginBottom: '1rem' }}>
                              <strong>Ghi chú:</strong>
                              <ul style={{ paddingLeft: '1.2rem', marginTop: '0.25rem' }}>
                                {currentQuizletQ.extraNotes.map((note, idx) => (
                                  <li key={idx}>{note}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Options List */}
                          <div className="quizlet-options-list">
                            {currentQuizletQ.options.map((opt) => {
                              const isCorrect = isCardRevealed && currentQuizletQ.correctAnswers.includes(opt.id);
                              return (
                                <div
                                  key={opt.id}
                                  className={`quizlet-option-item ${isCorrect ? 'is-correct' : ''}`}
                                >
                                  <span className="quizlet-option-key">
                                    {isCorrect ? <Check size={16} /> : opt.id}
                                  </span>
                                  <span className="quizlet-option-val">{opt.text}</span>
                                </div>
                              );
                            })}
                          </div>

                          {/* Dai Hoi Note on Reveal */}
                          {isCardRevealed && currentQuizletQ.daiHoiNote && (
                            <div className="daihoi-note-box">
                              <Landmark size={16} color="#dc2626" style={{ flexShrink: 0, marginTop: 2 }} />
                              <div>
                                <strong>Ghi nhớ mốc Đại hội:</strong> {currentQuizletQ.daiHoiNote}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()
                ) : quizletViewMode === 'quiz' ? (
                  /* View Mode 2: Quick Quiz Mode inside Quizlet */
                  quizletQuizStyle === 'single' ? (
                    currentQuizletQ && (() => {
                      const savedAnswer = studyAnswers[currentQuizletQ.id];
                      const hasAnswered = !!savedAnswer;
                      const isMulti = currentQuizletQ.correctAnswers.length > 1;
                      const isBookmarked = bookmarks.has(currentQuizletQ.id);
                      const tempSelected = quizletTempMulti[currentQuizletQ.id] || [];

                      return (
                        <div className="study-layout">
                          <div
                            className="question-card"
                            onTouchStart={handleTouchStart}
                            onTouchEnd={handleTouchEnd}
                          >
                            <div className="mobile-swipe-hint">👈 Vuốt ngang màn hình để chuyển câu 👉</div>
                            <div className="mecha-hud-status">{currentSubject.protocol} // QUIZLET_FAST_QUIZ</div>

                            <div className="card-top">
                              <div className="meta-tags">
                                <span className="tag-chapter">{currentQuizletQ.chapterTitle.split(':')[0]}</span>
                                <span className="tag-topic">{currentQuizletQ.topicTitle.split('(')[0]}</span>
                                <span className="tag-topic" style={{ opacity: 0.8 }}>{currentQuizletQ.pageReference}</span>

                                {currentQuizletQ.subtopicBadge && (
                                  <span
                                    className="tag-subtopic-badge"
                                    title={currentQuizletQ.subtopicTitle}
                                  >
                                    <Sparkles size={11} /> {currentQuizletQ.subtopicBadge}
                                  </span>
                                )}

                                {(currentQuizletQ.isDaiHoi || currentQuizletQ.daiHoiTag) && (
                                  <span
                                    className="tag-daihoi-badge"
                                    title={currentQuizletQ.daiHoiNote || 'Câu hỏi chuyên đề Đại Hội Đảng'}
                                  >
                                    <Landmark size={12} /> {currentQuizletQ.daiHoiTag || 'Đại Hội Đảng'}
                                  </span>
                                )}

                                {combo >= 2 && (
                                  <span className="combo-badge">
                                    <Flame size={14} />
                                    Combo x{combo}! (+{combo * 5} EXP)
                                  </span>
                                )}

                                {isMulti && (
                                  <span className="tag-chapter" style={{ background: 'var(--warning-bg)', color: '#d97706', borderColor: 'var(--warning-border)' }}>
                                    Chọn {currentQuizletQ.correctAnswers.length} đáp án
                                  </span>
                                )}
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                                {hasAnswered && (
                                  <button
                                    type="button"
                                    className="btn-wrong-tool"
                                    onClick={() => handleResetQuizletQuestion(currentQuizletQ.id)}
                                    title="Làm lại câu này (Phím R)"
                                  >
                                    <RotateCcw size={13} /> Làm lại
                                  </button>
                                )}

                                {wrongQuestions.has(currentQuizletQ.id) && (
                                  <button
                                    type="button"
                                    className="btn-wrong-remove"
                                    onClick={() => handleRemoveFromWrong(currentQuizletQ.id)}
                                    title="Đánh dấu đã hiểu câu này và xóa khỏi danh sách làm sai"
                                  >
                                    <Check size={14} /> Đã sửa đúng
                                  </button>
                                )}

                                <button
                                  type="button"
                                  className={`btn-bookmark ${isBookmarked ? 'bookmarked' : ''}`}
                                  onClick={() => toggleBookmark(currentQuizletQ.id)}
                                  title="Đánh dấu câu hỏi (Phím M)"
                                >
                                  <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
                                  {isBookmarked ? 'Đã ghim' : 'Đánh dấu'}
                                  <span className="kbd-badge">M</span>
                                </button>
                              </div>
                            </div>

                            <div className="question-title-wrap">
                              <div className="question-num">
                                <Zap size={15} color="var(--primary)" />
                                <span>CÂU {safeQuizletIndex + 1} / {quizletQuestions.length} (GỐC #{currentQuizletQ.id})</span>
                                {orderMode === 'logic' && currentQuizletQ.logicalOrder && (
                                  <span className="quizlet-logic-step-pill">
                                    <Sparkles size={12} /> Bước {currentQuizletQ.logicalOrder}
                                  </span>
                                )}
                              </div>
                              <h2 className="question-text">{currentQuizletQ.question}</h2>
                            </div>

                            {currentQuizletQ.extraNotes && currentQuizletQ.extraNotes.length > 0 && (
                              <div className="extra-notes-box">
                                <strong>Ghi chú mở rộng:</strong>
                                <ul style={{ paddingLeft: '1.2rem', marginTop: '0.25rem' }}>
                                  {currentQuizletQ.extraNotes.map((note, idx) => (
                                    <li key={idx}>{note}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            <div className="options-grid">
                              {currentQuizletQ.options.map((opt) => {
                                const isCorrect = currentQuizletQ.correctAnswers.includes(opt.id);
                                const isSelected = hasAnswered && savedAnswer.selected.includes(opt.id);
                                const isTempSelected = !hasAnswered && isMulti && tempSelected.includes(opt.id);

                                let stateClass = '';
                                if (hasAnswered) {
                                  if (isCorrect && isSelected) stateClass = 'state-correct';
                                  else if (!isCorrect && isSelected) stateClass = 'state-wrong';
                                  else if (isCorrect && !isSelected) stateClass = 'state-revealed-correct';
                                } else if (isTempSelected) {
                                  stateClass = 'state-correct';
                                }

                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    className={`option-btn ${stateClass}`}
                                    onClick={() => handleSelectOptionQuizlet(currentQuizletQ, opt.id)}
                                  >
                                    <div className="option-left">
                                      <div className="option-badge">
                                        {hasAnswered && isCorrect ? (
                                          <Check size={18} />
                                        ) : hasAnswered && isSelected && !isCorrect ? (
                                          <X size={18} />
                                        ) : (
                                          opt.id
                                        )}
                                      </div>
                                      <span className="option-text">{opt.text}</span>
                                    </div>
                                    <span className="kbd-badge">{opt.id}</span>
                                  </button>
                                );
                              })}
                            </div>

                            {isMulti && !hasAnswered && (
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                                  Chọn đủ {currentQuizletQ.correctAnswers.length} đáp án để tự động chấm ngay ({tempSelected.length}/{currentQuizletQ.correctAnswers.length})
                                </span>
                                <button
                                  type="button"
                                  className="btn-nav btn-nav-primary"
                                  onClick={() => handleConfirmMultiQuizlet(currentQuizletQ)}
                                  disabled={tempSelected.length === 0}
                                >
                                  Chốt đáp án ({tempSelected.length})
                                </button>
                              </div>
                            )}

                            {hasAnswered && (
                              <div className="explanation-card">
                                <div className="exp-title-row">
                                  <HelpCircle size={18} />
                                  <span>Giải Thích Chi Tiết</span>
                                  <span className="exp-citation-tag">{currentQuizletQ.pageReference}</span>
                                </div>
                                <div className="explanation-body" style={{ borderTop: 'none', paddingTop: '0.25rem' }}>
                                  <p>{currentQuizletQ.explanation}</p>
                                  {currentQuizletQ.daiHoiNote && (
                                    <div className="daihoi-note-box">
                                      <Landmark size={16} color="#dc2626" style={{ flexShrink: 0, marginTop: 2 }} />
                                      <div>
                                        <strong>Ghi nhớ mốc Đại hội:</strong> {currentQuizletQ.daiHoiNote}
                                      </div>
                                    </div>
                                  )}
                                  <div className="citation-book">
                                    <ExternalLink size={14} />
                                    <span>{currentQuizletQ.textbook} ({currentQuizletQ.pageReference})</span>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Bottom Navigation Buttons */}
                            <div className="card-bottom-actions">
                              <div className="nav-buttons-group">
                                <button
                                  type="button"
                                  className="btn-nav"
                                  disabled={safeQuizletIndex === 0}
                                  onClick={() => {
                                    playClickSound();
                                    setQuizletIndex((prev) => Math.max(0, prev - 1));
                                  }}
                                >
                                  <ChevronLeft size={16} /> Câu trước
                                  <span className="kbd-badge">←</span>
                                </button>

                                <button
                                  type="button"
                                  className="btn-nav btn-nav-primary"
                                  disabled={safeQuizletIndex >= quizletQuestions.length - 1}
                                  onClick={() => {
                                    playClickSound();
                                    setQuizletIndex((prev) => Math.min(quizletQuestions.length - 1, prev + 1));
                                  }}
                                >
                                  Câu tiếp <ChevronRight size={16} />
                                  <span className="kbd-badge">→</span>
                                </button>
                              </div>

                              {hasAnswered && (
                                <button
                                  type="button"
                                  className="btn-nav"
                                  onClick={() => handleResetQuizletQuestion(currentQuizletQ.id)}
                                  title="Làm lại câu này (Phím R)"
                                >
                                  <RotateCcw size={15} /> Làm lại câu này
                                  <span className="kbd-badge">R</span>
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Right Sidebar: Quick Quiz Progress & Matrix */}
                          <div className="sidebar-panel">
                            <div className="stats-card">
                              <div className="stats-header">
                                <span>Tiến Độ Đề Đang Chọn</span>
                                <span style={{ color: 'var(--primary)', fontWeight: 800 }}>
                                  {quizletStats.accuracy}% Chuẩn
                                </span>
                              </div>

                              <div className="stats-grid">
                                <div className="stat-box">
                                  <span className="stat-value" style={{ color: 'var(--primary)' }}>
                                    {quizletStats.answered}/{quizletStats.total}
                                  </span>
                                  <span className="stat-label">Đã làm trong mục</span>
                                </div>
                                <div className="stat-box">
                                  <span className="stat-value" style={{ color: 'var(--success)' }}>
                                    {quizletStats.correct}
                                  </span>
                                  <span className="stat-label">Trả lời đúng</span>
                                </div>
                                <div className="stat-box">
                                  <span className="stat-value" style={{ color: 'var(--error)' }}>
                                    {quizletStats.wrong}
                                  </span>
                                  <span className="stat-label">Trả lời sai</span>
                                </div>
                                <div className="stat-box">
                                  <span className="stat-value" style={{ color: 'var(--bookmark)' }}>
                                    {bookmarks.size}
                                  </span>
                                  <span className="stat-label">Đã ghim</span>
                                </div>
                              </div>

                              <div className="progress-bar-wrap">
                                <div
                                  className="progress-bar-fill"
                                  style={{ width: `${quizletStats.total > 0 ? (quizletStats.answered / quizletStats.total) * 100 : 0}%` }}
                                />
                              </div>
                            </div>

                            <div className="navigator-card">
                              <div className="nav-grid-header">
                                <span>Ma Trận Đề ({quizletQuestions.length} câu)</span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                  Câu #{currentQuizletQ.id}
                                </span>
                              </div>

                              <div className="nav-grid-scroll">
                                {quizletQuestions.map((q, idx) => {
                                  const ans = studyAnswers[q.id];
                                  const isCurrent = idx === safeQuizletIndex;
                                  const isQBookmarked = bookmarks.has(q.id);
                                  const hasWrong = wrongQuestions.has(q.id);

                                  let chipClass = 'nav-chip';
                                  if (isCurrent) chipClass += ' chip-current';
                                  else if (ans && ans.isCorrect) chipClass += ' chip-correct';
                                  else if (ans && !ans.isCorrect) chipClass += ' chip-wrong';
                                  if (isQBookmarked) chipClass += ' chip-bookmarked';
                                  if (hasWrong) chipClass += ' chip-has-wrong';

                                  return (
                                    <button
                                      key={q.id}
                                      type="button"
                                      className={chipClass}
                                      onClick={() => {
                                        playClickSound();
                                        setQuizletIndex(idx);
                                      }}
                                      title={`Câu ${q.id}: ${q.question.slice(0, 50)}...`}
                                    >
                                      {q.id}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    /* Scroll Style: Continuous Fast Exam Sheet */
                    <div className="quizlet-scroll-quiz-container">
                      <div className="quizlet-scroll-summary-bar">
                        <div className="quizlet-scroll-summary-metrics">
                          <span className="quizlet-scroll-metric">
                            Đã làm: <strong>{quizletStats.answered}/{quizletStats.total}</strong>
                          </span>
                          <span className="quizlet-scroll-metric correct">
                            Đúng: <strong>{quizletStats.correct}</strong>
                          </span>
                          <span className="quizlet-scroll-metric wrong">
                            Sai: <strong>{quizletStats.wrong}</strong>
                          </span>
                          <span className="quizlet-scroll-metric">
                            Chuẩn: <strong>{quizletStats.accuracy}%</strong>
                          </span>
                        </div>
                        <div className="quizlet-scroll-progress-wrap">
                          <div
                            className="progress-bar-fill"
                            style={{ width: `${quizletStats.total > 0 ? (quizletStats.answered / quizletStats.total) * 100 : 0}%` }}
                          />
                        </div>
                      </div>

                      <div className="quizlet-scroll-items">
                        {quizletQuestions.map((q, idx) => {
                          const savedAnswer = studyAnswers[q.id];
                          const hasAnswered = !!savedAnswer;
                          const isMulti = q.correctAnswers.length > 1;
                          const isBookmarked = bookmarks.has(q.id);
                          const tempSelected = quizletTempMulti[q.id] || [];

                          const showSectionHeader =
                            orderMode === 'logic' &&
                            !quizletShuffled &&
                            q.subtopicTitle &&
                            (idx === 0 || quizletQuestions[idx - 1].subtopicTitle !== q.subtopicTitle);

                          return (
                            <React.Fragment key={q.id}>
                              {showSectionHeader && (
                                <div className="quizlet-list-section-header">
                                  <div className="quizlet-section-title-wrap">
                                    <Sparkles size={16} />
                                    <span>{q.subtopicTitle}</span>
                                  </div>
                                  <span className="quizlet-section-count">
                                    {quizletQuestions.filter(item => item.subtopicId === q.subtopicId).length} câu
                                  </span>
                                </div>
                              )}

                              <div className="question-card quizlet-scroll-card">
                                <div className="card-top">
                                  <div className="meta-tags">
                                    <span className="tag-chapter">CÂU {idx + 1} / {quizletQuestions.length}</span>
                                    <span className="tag-topic">Gốc #{q.id}</span>
                                    {q.subtopicBadge && (
                                      <span className="tag-subtopic-badge" title={q.subtopicTitle}>
                                        <Sparkles size={11} /> {q.subtopicBadge}
                                      </span>
                                    )}
                                    {(q.isDaiHoi || q.daiHoiTag) && (
                                      <span className="tag-daihoi-badge">
                                        <Landmark size={12} /> {q.daiHoiTag || 'Đại Hội Đảng'}
                                      </span>
                                    )}
                                    {isMulti && (
                                      <span className="tag-chapter" style={{ background: 'var(--warning-bg)', color: '#d97706', borderColor: 'var(--warning-border)' }}>
                                        Chọn {q.correctAnswers.length} đáp án
                                      </span>
                                    )}
                                  </div>

                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                                    {hasAnswered && (
                                      <button
                                        type="button"
                                        className="btn-wrong-tool"
                                        onClick={() => handleResetQuizletQuestion(q.id)}
                                        title="Làm lại câu này"
                                      >
                                        <RotateCcw size={13} /> Làm lại
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      className={`btn-bookmark-mini ${isBookmarked ? 'bookmarked' : ''}`}
                                      onClick={() => toggleBookmark(q.id)}
                                      title="Đánh dấu câu này"
                                    >
                                      <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
                                    </button>
                                  </div>
                                </div>

                                <h3 className="question-text" style={{ fontSize: '1.06rem' }}>{q.question}</h3>

                                <div className="options-grid" style={{ gap: '0.55rem' }}>
                                  {q.options.map((opt) => {
                                    const isCorrect = q.correctAnswers.includes(opt.id);
                                    const isSelected = hasAnswered && savedAnswer.selected.includes(opt.id);
                                    const isTempSelected = !hasAnswered && isMulti && tempSelected.includes(opt.id);

                                    let stateClass = '';
                                    if (hasAnswered) {
                                      if (isCorrect && isSelected) stateClass = 'state-correct';
                                      else if (!isCorrect && isSelected) stateClass = 'state-wrong';
                                      else if (isCorrect && !isSelected) stateClass = 'state-revealed-correct';
                                    } else if (isTempSelected) {
                                      stateClass = 'state-correct';
                                    }

                                    return (
                                      <button
                                        key={opt.id}
                                        type="button"
                                        className={`option-btn ${stateClass}`}
                                        style={{ padding: '0.75rem 1rem' }}
                                        onClick={() => handleSelectOptionQuizlet(q, opt.id)}
                                      >
                                        <div className="option-left">
                                          <div className="option-badge" style={{ width: 30, height: 30, fontSize: '0.82rem' }}>
                                            {hasAnswered && isCorrect ? (
                                              <Check size={16} />
                                            ) : hasAnswered && isSelected && !isCorrect ? (
                                              <X size={16} />
                                            ) : (
                                              opt.id
                                            )}
                                          </div>
                                          <span className="option-text" style={{ fontSize: '0.92rem' }}>{opt.text}</span>
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>

                                {isMulti && !hasAnswered && tempSelected.length > 0 && (
                                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    <button
                                      type="button"
                                      className="btn-nav btn-nav-primary"
                                      onClick={() => handleConfirmMultiQuizlet(q)}
                                    >
                                      Chốt đáp án ({tempSelected.length}/{q.correctAnswers.length})
                                    </button>
                                  </div>
                                )}

                                {hasAnswered && (
                                  <div className="explanation-card" style={{ padding: '0.85rem 1rem' }}>
                                    <div className="exp-title-row" style={{ fontSize: '0.85rem' }}>
                                      <HelpCircle size={16} />
                                      <span>Giải thích ({q.pageReference})</span>
                                    </div>
                                    <p style={{ margin: 0, fontSize: '0.86rem', lineHeight: 1.55 }}>{q.explanation}</p>
                                  </div>
                                )}
                              </div>
                            </React.Fragment>
                          );
                        })}
                      </div>
                    </div>
                  )
                ) : (
                  /* View Mode 2: List View */
                  <div className="quizlet-list-container">
                    <div className="quizlet-list-header">
                      <span>Hiển thị <strong>{quizletQuestions.length}</strong> câu hỏi</span>
                      <button
                        type="button"
                        className="pill-btn"
                        onClick={() => {
                          playClickSound();
                          if (expandedListIds.size === quizletQuestions.length) {
                            setExpandedListIds(new Set());
                          } else {
                            setExpandedListIds(new Set(quizletQuestions.map(q => q.id)));
                          }
                        }}
                      >
                        {expandedListIds.size === quizletQuestions.length ? <EyeOff size={14} /> : <Eye size={14} />}
                        {expandedListIds.size === quizletQuestions.length ? 'Thu gọn tất cả' : 'Mở tất cả đáp án'}
                      </button>
                    </div>

                    <div className="quizlet-list-items">
                      {quizletQuestions.map((q, idx) => {
                        const isExpanded = expandedListIds.has(q.id);
                        const isBookmarked = bookmarks.has(q.id);

                        const showSectionHeader =
                          orderMode === 'logic' &&
                          !quizletShuffled &&
                          q.subtopicTitle &&
                          (idx === 0 || quizletQuestions[idx - 1].subtopicTitle !== q.subtopicTitle);

                        return (
                          <React.Fragment key={q.id}>
                            {showSectionHeader && (
                              <div className="quizlet-list-section-header">
                                <div className="quizlet-section-title-wrap">
                                  <Sparkles size={16} />
                                  <span>{q.subtopicTitle}</span>
                                </div>
                                <span className="quizlet-section-count">
                                  {quizletQuestions.filter(item => item.subtopicId === q.subtopicId).length} câu
                                </span>
                              </div>
                            )}

                            <div
                              className={`quizlet-list-item ${isExpanded ? 'is-expanded' : ''}`}
                              onClick={() => {
                                playClickSound();
                                setExpandedListIds(prev => {
                                  const next = new Set(prev);
                                  if (next.has(q.id)) next.delete(q.id);
                                  else next.add(q.id);
                                  return next;
                                });
                              }}
                            >
                              <div className="quizlet-list-item-header">
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
                                  <span className="quizlet-list-num">#{q.id}</span>
                                  <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                                      <span className="quizlet-list-qtext">{q.question}</span>
                                      {q.subtopicBadge && (
                                        <span className="quizlet-list-subtopic-badge">
                                          {q.subtopicBadge}
                                        </span>
                                      )}
                                      {(q.isDaiHoi || q.daiHoiTag) && (
                                        <span className="quizlet-list-daihoi-badge">
                                          🏛️ {q.daiHoiTag || 'Đại Hội Đảng'}
                                        </span>
                                      )}
                                    </div>
                                    {q.correctAnswers.length > 1 && (
                                      <div style={{ marginTop: '0.25rem' }}>
                                        <span className="quizlet-multi-note" style={{ fontSize: '0.72rem', padding: '0.15rem 0.45rem', marginTop: 0 }}>
                                          📝 Chọn nhiều đáp án ({q.correctAnswers.length} đáp án)
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                                  <button
                                    type="button"
                                    className={`btn-bookmark-mini ${isBookmarked ? 'bookmarked' : ''}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleBookmark(q.id);
                                    }}
                                    title="Đánh dấu câu này"
                                  >
                                    <Bookmark size={15} fill={isBookmarked ? 'currentColor' : 'none'} />
                                  </button>
                                  <span className="quizlet-list-expand-btn">
                                    {isExpanded ? 'Ẩn đáp án ▲' : 'Bấm xem đáp án ▼'}
                                  </span>
                                </div>
                              </div>

                              {isExpanded && (
                                <div className="quizlet-list-item-body" onClick={(e) => e.stopPropagation()}>
                                  <div className="quizlet-options-revealed" style={{ margin: '0.5rem 0' }}>
                                    {q.options.map((opt) => {
                                      const isCorrect = q.correctAnswers.includes(opt.id);
                                      return (
                                        <div
                                          key={opt.id}
                                          className={`quizlet-option-item ${isCorrect ? 'is-correct' : ''}`}
                                          style={{ padding: '0.5rem 0.85rem' }}
                                        >
                                          <span className="quizlet-option-key" style={{ width: 24, height: 24, fontSize: '0.75rem' }}>
                                            {isCorrect ? <Check size={14} /> : opt.id}
                                          </span>
                                          <span className="quizlet-option-val" style={{ fontSize: '0.88rem' }}>{opt.text}</span>
                                        </div>
                                      );
                                    })}
                                  </div>

                                  <div className="quizlet-explanation-box" style={{ marginTop: '0.6rem', padding: '0.75rem 1rem' }}>
                                    <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.55 }}>{q.explanation}</p>
                                    <div className="citation-book" style={{ marginTop: '0.4rem', fontSize: '0.75rem' }}>
                                      <ExternalLink size={12} />
                                      <span>{q.textbook} ({q.pageReference})</span>
                                    </div>
                                  </div>

                                  {q.daiHoiNote && (
                                    <div className="daihoi-note-box" style={{ marginTop: '0.5rem', marginBottom: '0.5rem' }}>
                                      <Landmark size={15} color="#dc2626" style={{ flexShrink: 0, marginTop: 2 }} />
                                      <div>
                                        <strong>Ghi nhớ mốc Đại hội:</strong> {q.daiHoiNote}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Banner when in Wrong Questions Review Mode */}
                {onlyWrong && (
                  <div className="wrong-questions-banner">
                    <div className="wrong-banner-content">
                      <div className="wrong-banner-icon">
                        <AlertTriangle size={20} color="#ef4444" />
                      </div>
                      <div>
                        <div className="wrong-banner-title">
                          BỘ ÔN TẬP CÂU HỎI LÀM SAI ({filteredQuestions.length} CÂU)
                        </div>
                        <div className="wrong-banner-desc">
                          Luyện tập lại các câu hỏi bạn từng trả lời sai để củng cố kiến thức và khắc phục lỗ hổng.
                        </div>
                      </div>
                    </div>

                    <div className="wrong-banner-actions">
                      <button
                        className="btn-wrong-tool"
                        onClick={handleResetWrongAnswers}
                        title="Xóa lựa chọn cũ để làm lại như mới"
                      >
                        <RotateCcw size={14} /> Làm lại từ đầu
                      </button>
                      <button
                        className="btn-wrong-tool btn-wrong-danger"
                        onClick={handleClearAllWrong}
                        title="Xóa danh sách các câu hỏi làm sai"
                      >
                        <Trash2 size={14} /> Xóa danh sách
                      </button>
                    </div>
                  </div>
                )}

                {/* Dai Hoi Dang Cheat-Sheet Guide Banner */}
                {onlyDaiHoi && (
                  <div className="daihoi-guide-banner">
                    <div className="daihoi-guide-header">
                      <div className="daihoi-guide-title">
                        <Landmark size={20} color="#dc2626" />
                        <span>SỔ TAY GHI NHỚ MỐC ĐẠI HỘI ĐẢNG (TRỌNG TÂM ÔN THI)</span>
                      </div>
                      <span className="daihoi-guide-count">{filteredQuestions.length} câu hỏi Đại hội</span>
                    </div>
                    <div className="daihoi-timeline-grid">
                      <div className="daihoi-timeline-card">
                        <div className="daihoi-tag">ĐẠI HỘI VI (12/1986)</div>
                        <div className="daihoi-desc">Khởi xướng đường lối <strong>Đổi mới toàn diện</strong>; đổi mới cơ chế quản lý kinh tế, xóa bao cấp, phát triển kinh tế nhiều thành phần.</div>
                      </div>
                      <div className="daihoi-timeline-card">
                        <div className="daihoi-tag highlight">ĐẠI HỘI IX (4/2001) ★</div>
                        <div className="daihoi-desc">Lần đầu tiên <strong>chính thức xác định KTTT định hướng XHCN là mô hình kinh tế tổng quát</strong>; KH&CN và kinh tế tri thức có bước tiến nhảy vọt.</div>
                      </div>
                      <div className="daihoi-timeline-card">
                        <div className="daihoi-tag">ĐẠI HỘI X (4/2006)</div>
                        <div className="daihoi-desc">Mục tiêu đẩy mạnh <strong>CNH, HĐH gắn với kinh tế tri thức</strong>; hoàn thiện thể chế KTTT định hướng XHCN.</div>
                      </div>
                      <div className="daihoi-timeline-card">
                        <div className="daihoi-tag">ĐẠI HỘI XII (1/2016)</div>
                        <div className="daihoi-desc">Bài học cốt lõi <strong>"Dân là gốc"</strong>; kinh tế tư nhân là một động lực quan trọng của nền kinh tế.</div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="study-layout">
                {/* Active Question Card (Mecha HUD with Spring Physics) */}
                {currentQ && (() => {
                  const savedAnswer = studyAnswers[currentQ.id];
                  const hasAnswered = !!savedAnswer;
                  const isMulti = currentQ.correctAnswers.length > 1;
                  const isBookmarked = bookmarks.has(currentQ.id);

                  return (
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentQ.id}
                        initial={{ opacity: 0, y: 14, scale: 0.985 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -14, scale: 0.985 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 350 }}
                        className="question-card"
                        onTouchStart={handleTouchStart}
                        onTouchEnd={handleTouchEnd}
                      >
                        {/* Mobile Swipe Hint */}
                        <div className="mobile-swipe-hint">👈 Vuốt ngang màn hình để chuyển câu 👉</div>

                        {/* Sci-Fi Tech Status Line */}
                        <div className="mecha-hud-status">{currentSubject.protocol}</div>

                        {/* Top Meta */}
                        <div className="card-top">
                          <div className="meta-tags">
                            <span className="tag-chapter">{currentQ.chapterTitle.split(':')[0]}</span>
                            <span className="tag-topic">{currentQ.topicTitle.split('(')[0]}</span>
                            <span className="tag-topic" style={{ opacity: 0.8 }}>{currentQ.pageReference}</span>
                            
                            {currentQ.subtopicBadge && (
                              <span
                                className="tag-subtopic-badge"
                                title={currentQ.subtopicTitle}
                              >
                                <Sparkles size={11} /> {currentQ.subtopicBadge}
                              </span>
                            )}

                            {(currentQ.isDaiHoi || currentQ.daiHoiTag) && (
                              <span
                                className="tag-daihoi-badge"
                                title={currentQ.daiHoiNote || 'Câu hỏi chuyên đề Đại Hội Đảng'}
                              >
                                <Landmark size={12} /> {currentQ.daiHoiTag || 'Đại Hội Đảng'}
                              </span>
                            )}

                            {/* Wrong Question Tag */}
                            {wrongQuestions.has(currentQ.id) && (
                              <span className="tag-wrong-warning" title="Câu hỏi này nằm trong bộ câu hỏi làm sai">
                                <AlertCircle size={12} />
                                Câu làm sai
                              </span>
                            )}

                            {/* Combo Badge */}
                            {combo >= 2 && (
                              <span className="combo-badge">
                                <Flame size={14} />
                                Combo x{combo}! (+{combo * 5} EXP)
                              </span>
                            )}

                            {isMulti && (
                              <span className="tag-chapter" style={{ background: 'var(--warning-bg)', color: '#d97706', borderColor: 'var(--warning-border)' }}>
                                Nhiều đáp án đúng ({currentQ.correctAnswers.length})
                              </span>
                            )}
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                            {/* Remove from wrong questions button */}
                            {wrongQuestions.has(currentQ.id) && (
                              <button
                                className="btn-wrong-remove"
                                onClick={() => handleRemoveFromWrong(currentQ.id)}
                                title="Đánh dấu đã hiểu câu này và xóa khỏi danh sách làm sai"
                              >
                                <Check size={14} />
                                Đã sửa đúng
                              </button>
                            )}

                            {/* Bookmark Button */}
                            <button
                              className={`btn-bookmark ${isBookmarked ? 'bookmarked' : ''}`}
                              onClick={() => toggleBookmark(currentQ.id)}
                              title="Đánh dấu câu hỏi để xem lại sau (Phím M)"
                            >
                              <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
                              {isBookmarked ? 'Đã ghim' : 'Đánh dấu'}
                              <span className="kbd-badge">M</span>
                            </button>
                          </div>
                        </div>

                        {/* Question Text */}
                        <div className="question-title-wrap">
                          <div className="question-num">
                            <Zap size={15} color="var(--primary)" />
                            <span>CÂU HỎI #{currentQ.id} / {rawQuestions.length}</span>
                            {orderMode === 'logic' && currentQ.logicalOrder && (
                              <span className="quizlet-logic-step-pill">
                                <Sparkles size={12} /> Bước {currentQ.logicalOrder}
                              </span>
                            )}
                          </div>
                          <h2 className="question-text">{currentQ.question}</h2>
                        </div>

                        {/* Extra Notes */}
                        {currentQ.extraNotes && currentQ.extraNotes.length > 0 && (
                          <div className="extra-notes-box">
                            <strong>Ghi chú mở rộng:</strong>
                            <ul style={{ paddingLeft: '1.2rem', marginTop: '0.25rem' }}>
                              {currentQ.extraNotes.map((note, idx) => (
                                <li key={idx}>{note}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Options Grid (Mecha Energy Buttons) */}
                        <div className="options-grid">
                          {currentQ.options.map((opt) => {
                            const isCorrect = currentQ.correctAnswers.includes(opt.id);
                            const isSelected = hasAnswered && savedAnswer.selected.includes(opt.id);
                            const isTempSelected = !hasAnswered && isMulti && tempMultiSelections.includes(opt.id);

                            let stateClass = '';
                            if (hasAnswered) {
                              if (isCorrect && isSelected) {
                                stateClass = 'state-correct';
                              } else if (!isCorrect && isSelected) {
                                stateClass = 'state-wrong';
                              } else if (isCorrect && !isSelected) {
                                stateClass = 'state-revealed-correct';
                              }
                            } else if (isTempSelected) {
                              stateClass = 'state-correct';
                            }

                            return (
                              <button
                                key={opt.id}
                                className={`option-btn ${stateClass}`}
                                onClick={() => handleSelectOptionStudy(opt.id)}
                              >
                                <div className="option-left">
                                  <div className="option-badge">
                                    {hasAnswered && isCorrect ? (
                                      <Check size={18} />
                                    ) : hasAnswered && isSelected && !isCorrect ? (
                                      <X size={18} />
                                    ) : (
                                      opt.id
                                    )}
                                  </div>
                                  <span className="option-text">{opt.text}</span>
                                </div>
                                <span className="kbd-badge">{opt.id}</span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Multi-choice Confirmation Button */}
                        {isMulti && !hasAnswered && (
                          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                            <button
                              className="btn-nav btn-nav-primary"
                              onClick={handleConfirmMultiStudy}
                              disabled={tempMultiSelections.length === 0}
                            >
                              Xác nhận chọn ({tempMultiSelections.length} đáp án)
                            </button>
                          </div>
                        )}

                        {/* Explanation Section */}
                        {hasAnswered && (
                          <div className="explanation-card">
                            <div
                              className="explanation-header"
                              onClick={() => {
                                setShowExplanation(!showExplanation);
                                playClickSound();
                              }}
                            >
                              <div className="exp-title-row">
                                <HelpCircle size={20} />
                                <span>{currentSubject.explanationTitle || 'Giải Thích Chi Tiết Từ Giáo Trình'}</span>
                                <span className="exp-citation-tag">{currentQ.pageReference}</span>
                              </div>
                              <span style={{ fontSize: '0.825rem', color: 'var(--primary)', fontWeight: 700 }}>
                                {showExplanation ? 'Thu gọn ▲' : 'Xem chi tiết (+2 EXP) ▼'}
                              </span>
                            </div>

                            {showExplanation && (
                              <div className="explanation-body">
                                <p>{currentQ.explanation}</p>
                                {currentQ.daiHoiNote && (
                                  <div className="daihoi-note-box">
                                    <Landmark size={16} color="#dc2626" style={{ flexShrink: 0, marginTop: 2 }} />
                                    <div>
                                      <strong>Ghi nhớ mốc Đại hội:</strong> {currentQ.daiHoiNote}
                                    </div>
                                  </div>
                                )}
                                <div className="citation-book">
                                  <ExternalLink size={14} />
                                  <span>{currentQ.textbook} ({currentQ.pageReference})</span>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Wrong question resolution feedback */}
                        {wrongQuestions.has(currentQ.id) && hasAnswered && (
                          <div className="wrong-question-help-box">
                            {savedAnswer.isCorrect ? (
                              <div className="wrong-resolved-box">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                  <CheckCircle2 size={20} color="var(--success)" />
                                  <div>
                                    <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--success)' }}>
                                      🎉 Xuất sắc! Bạn đã trả lời đúng câu hỏi này!
                                    </div>
                                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                      Xóa câu này khỏi danh sách câu sai nếu bạn đã nắm vững kiến thức.
                                    </div>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  className="btn-remove-from-wrong"
                                  onClick={() => handleRemoveFromWrong(currentQ.id)}
                                >
                                  <Check size={14} /> Bỏ khỏi bộ câu sai (+15 EXP)
                                </button>
                              </div>
                            ) : (
                              <div className="wrong-reminder-box">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.85rem' }}>
                                  <AlertTriangle size={16} color="var(--error)" />
                                  <span>Câu này vẫn chưa chọn đúng. Hãy xem kỹ giải thích từ giáo trình phía trên!</span>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Bottom Navigation Buttons */}
                        <div className="card-bottom-actions">
                          <div className="nav-buttons-group">
                            <button
                              className="btn-nav"
                              disabled={safeCurrentIndex === 0}
                              onClick={() => {
                                playClickSound();
                                setCurrentIndex(prev => Math.max(0, prev - 1));
                                setShowExplanation(false);
                              }}
                            >
                              <ChevronLeft size={16} /> Câu trước
                              <span className="kbd-badge">←</span>
                            </button>

                            <button
                              className="btn-nav btn-nav-primary"
                              disabled={safeCurrentIndex === filteredQuestions.length - 1}
                              onClick={() => {
                                playClickSound();
                                setCurrentIndex(prev => Math.min(filteredQuestions.length - 1, prev + 1));
                                setShowExplanation(false);
                              }}
                            >
                              Câu tiếp <ChevronRight size={16} />
                              <span className="kbd-badge">→</span>
                            </button>
                          </div>

                          {/* Reset Question Answer (Phím R) */}
                          {hasAnswered && (
                            <button
                              type="button"
                              className="btn-nav"
                              onClick={handleResetCurrentQuestion}
                              title="Làm lại câu này (Phím R)"
                            >
                              <RotateCcw size={15} /> Làm lại câu này
                              <span className="kbd-badge">R</span>
                            </button>
                          )}
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  );
                })()}

                {/* Sidebar Stats & Gem Crystal Matrix */}
                <div className="sidebar-panel">
                  {/* Progress Stats */}
                  <div className="stats-card">
                    <div className="stats-header">
                      <span>Tiến Độ Học Tập</span>
                      <span style={{ color: 'var(--primary)', fontWeight: 800 }}>
                        {studyStats.accuracy}% Chuẩn
                      </span>
                    </div>

                    <div className="stats-grid">
                      <div className="stat-box">
                        <span className="stat-value" style={{ color: 'var(--primary)' }}>
                          {studyStats.answeredCount}
                        </span>
                        <span className="stat-label">Đã trả lời / {rawQuestions.length}</span>
                      </div>
                      <div className="stat-box">
                        <span className="stat-value" style={{ color: 'var(--success)' }}>
                          {studyStats.correctCount}
                        </span>
                        <span className="stat-label">Trả lời đúng</span>
                      </div>
                      <div
                        className="stat-box stat-box-interactive"
                        onClick={() => {
                          setOnlyWrong(!onlyWrong);
                          if (!onlyWrong) setOnlyBookmarked(false);
                          setCurrentIndex(0);
                          playClickSound();
                        }}
                        title="Nhấn để luyện tập bộ câu hỏi làm sai"
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span className="stat-value" style={{ color: 'var(--error)' }}>
                            {wrongQuestions.size}
                          </span>
                          <span className="stat-action-tag">Luyện tập →</span>
                        </div>
                        <span className="stat-label">Câu làm sai (Click để ôn)</span>
                      </div>
                      <div className="stat-box">
                        <span className="stat-value" style={{ color: 'var(--bookmark)' }}>
                          {bookmarks.size}
                        </span>
                        <span className="stat-label">Đã đánh dấu</span>
                      </div>
                    </div>

                    <div className="progress-bar-wrap">
                      <div
                        className="progress-bar-fill"
                        style={{ width: `${(studyStats.answeredCount / rawQuestions.length) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Gem Matrix Navigator Card */}
                  <div className="navigator-card">
                    <div className="nav-grid-header">
                      <span>Ma Trận Câu Hỏi ({filteredQuestions.length})</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Câu #{currentQ ? currentQ.id : 0}
                      </span>
                    </div>

                    <div className="nav-grid-scroll">
                      {filteredQuestions.map((q, idx) => {
                        const ans = studyAnswers[q.id];
                        const isCurrent = idx === safeCurrentIndex;
                        const isBookmarked = bookmarks.has(q.id);
                        const hasWrong = wrongQuestions.has(q.id);

                        let chipClass = 'nav-chip';
                        if (isCurrent) chipClass += ' chip-current';
                        else if (ans && ans.isCorrect) chipClass += ' chip-correct';
                        else if (ans && !ans.isCorrect) chipClass += ' chip-wrong';
                        if (isBookmarked) chipClass += ' chip-bookmarked';
                        if (hasWrong) chipClass += ' chip-has-wrong';

                        return (
                          <button
                            key={q.id}
                            className={chipClass}
                            onClick={() => {
                              playClickSound();
                              setCurrentIndex(idx);
                              setShowExplanation(false);
                            }}
                            title={`Câu ${q.id}: ${q.question.slice(0, 50)}...`}
                          >
                            {q.id}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </>
        ) : (
          /* =========================================================================
             EXAM MODE (BOSS CHALLENGE 60 MINUTES - 50 QUESTIONS)
             ========================================================================= */
          <>
            {examStatus === 'intro' && (
              <div className="result-card">
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
                  <div className="brand-icon" style={{ width: 68, height: 68, borderRadius: 16 }}>
                    <GraduationCap size={38} />
                  </div>
                </div>
                <h2>{currentSubject.examTitle}</h2>
                <p style={{ color: 'var(--text-muted)' }}>
                  Thử thách 50 câu trắc nghiệm mô phỏng phòng thi thật • Chinh phục Rank S
                </p>

                <div className="stats-grid" style={{ maxWidth: 520, margin: '1rem auto' }}>
                  <div className="stat-box">
                    <span className="stat-value">50</span>
                    <span className="stat-label">Số câu hỏi (ngẫu nhiên từ {rawQuestions.length} câu)</span>
                  </div>
                  <div className="stat-box">
                    <span className="stat-value">60:00</span>
                    <span className="stat-label">Thời gian làm bài (Phút)</span>
                  </div>
                  <div className="stat-box">
                    <span className="stat-value">Rank S</span>
                    <span className="stat-label">Cấp bậc tối đa (≥ 9.0 Điểm)</span>
                  </div>
                  <div className="stat-box">
                    <span className="stat-value">+350</span>
                    <span className="stat-label">EXP Thưởng tối đa</span>
                  </div>
                </div>

                <div style={{ textAlign: 'left', backgroundColor: 'var(--bg-tertiary)', padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem' }}>
                  <h4 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <ShieldCheck size={18} color="var(--primary)" /> Quy chế & Hướng dẫn:
                  </h4>
                  <ul style={{ paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <li>Hệ thống bốc ngẫu nhiên 50 câu từ ngân hàng {rawQuestions.length} câu chuẩn.</li>
                    <li>Trong lúc làm bài, đáp án đúng sẽ <strong>không hiển thị</strong> để đảm bảo tính khách quan.</li>
                    <li>Có thể đánh dấu những câu phân vân để kiểm tra lại trước khi bấm nộp bài.</li>
                    <li>Hết 60 phút hệ thống sẽ tự động thu bài và hiển thị kết quả phân loại Rank kèm trích dẫn giáo trình.</li>
                  </ul>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1rem' }}>
                  <button
                    className="btn-submit-exam"
                    style={{ fontSize: '1.1rem', padding: '0.9rem 2.8rem' }}
                    onClick={startExam}
                  >
                    Bắt Đầu Thi Ngay
                  </button>
                </div>
              </div>
            )}

            {examStatus === 'active' && examQuestions.length > 0 && (() => {
              const currentExamQ = examQuestions[examCurrentIndex];
              const selectedOpts = examAnswers[currentExamQ.id] || [];
              const isMulti = currentExamQ.correctAnswers.length > 1;
              const isBookmarked = examBookmarks.has(currentExamQ.id);

              const answeredExamCount = Object.keys(examAnswers).length;

              let timerClass = 'timer-box';
              if (timeLeft <= 300) timerClass += ' danger';
              else if (timeLeft <= 600) timerClass += ' warning';

              return (
                <div>
                  {/* Top Exam Header Banner */}
                  <div className="exam-header-banner">
                    <div>
                      <h3 style={{ fontSize: '1.3rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Clock size={22} /> {currentSubject.examSubtitle}
                      </h3>
                      <div style={{ fontSize: '0.875rem', opacity: 0.9 }}>
                        Đã làm: {answeredExamCount} / 50 câu &bull; Đã đánh dấu: {examBookmarks.size} câu
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div className={timerClass}>
                        <Clock size={24} />
                        <span>{formatTime(timeLeft)}</span>
                      </div>

                      <button
                        className="btn-submit-exam"
                        onClick={() => {
                          playClickSound();
                          setShowSubmitConfirm(true);
                        }}
                      >
                        Nộp Bài Thi
                      </button>
                    </div>
                  </div>

                  {/* Exam Question Card & Grid with Motion */}
                  <div className="study-layout">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentExamQ.id}
                        initial={{ opacity: 0, y: 14, scale: 0.985 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -14, scale: 0.985 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 350 }}
                        className="question-card"
                        onTouchStart={handleTouchStart}
                        onTouchEnd={handleTouchEnd}
                      >
                        {/* Mobile Swipe Hint */}
                        <div className="mobile-swipe-hint">👈 Vuốt ngang màn hình để chuyển câu 👉</div>

                        <div className="mecha-hud-status">// TIME_TRIAL_EXAM // 50_QUESTIONS</div>

                        <div className="card-top">
                          <div className="meta-tags">
                            <span className="tag-chapter">{currentExamQ.chapterTitle.split(':')[0]}</span>
                            <span className="tag-topic">{currentExamQ.topicTitle.split('(')[0]}</span>
                            {isMulti && (
                              <span className="tag-chapter" style={{ background: 'var(--warning-bg)', color: '#d97706', borderColor: 'var(--warning-border)' }}>
                                Chọn {currentExamQ.correctAnswers.length} đáp án đúng
                              </span>
                            )}
                          </div>

                          <button
                            className={`btn-bookmark ${isBookmarked ? 'bookmarked' : ''}`}
                            onClick={() => {
                              playClickSound();
                              setExamBookmarks((prev) => {
                                const next = new Set(prev);
                                if (next.has(currentExamQ.id)) next.delete(currentExamQ.id);
                                else next.add(currentExamQ.id);
                                return next;
                              });
                            }}
                            title="Đánh dấu câu này để xem lại trước khi nộp bài (Phím M)"
                          >
                            <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
                            {isBookmarked ? 'Đã đánh dấu xem lại' : 'Đánh dấu xem lại'}
                          </button>
                        </div>

                        <div className="question-title-wrap">
                          <div className="question-num">
                            CÂU HỎI {examCurrentIndex + 1} / 50 (GỐC: CÂU #{currentExamQ.id})
                          </div>
                          <h2 className="question-text">{currentExamQ.question}</h2>
                        </div>

                        {/* Options Grid */}
                        <div className="options-grid">
                          {currentExamQ.options.map((opt) => {
                            const isSelected = selectedOpts.includes(opt.id);
                            return (
                              <button
                                key={opt.id}
                                className={`option-btn ${isSelected ? 'state-correct' : ''}`}
                                onClick={() => handleSelectOptionExam(opt.id)}
                              >
                                <div className="option-left">
                                  <div className="option-badge">
                                    {isSelected ? <Check size={18} /> : opt.id}
                                  </div>
                                  <span className="option-text">{opt.text}</span>
                                </div>
                                <span className="kbd-badge">{opt.id}</span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Bottom Nav */}
                        <div className="card-bottom-actions">
                          <div className="nav-buttons-group">
                            <button
                              className="btn-nav"
                              disabled={examCurrentIndex === 0}
                              onClick={() => {
                                playClickSound();
                                setExamCurrentIndex(prev => Math.max(0, prev - 1));
                              }}
                            >
                              <ChevronLeft size={16} /> Câu trước
                            </button>

                            <button
                              className="btn-nav btn-nav-primary"
                              disabled={examCurrentIndex === examQuestions.length - 1}
                              onClick={() => {
                                playClickSound();
                                setExamCurrentIndex(prev => Math.min(examQuestions.length - 1, prev + 1));
                              }}
                            >
                              Câu tiếp <ChevronRight size={16} />
                            </button>
                          </div>

                          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            Dùng phím số 1-4 hoặc A-D để chọn đáp án
                          </span>
                        </div>
                      </motion.div>
                    </AnimatePresence>

                    {/* 50 Questions Map */}
                    <div className="sidebar-panel">
                      <div className="navigator-card" style={{ maxHeight: 'none' }}>
                        <div className="nav-grid-header">
                          <span>Bảng 50 Câu Hỏi</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {answeredExamCount}/50 đã chọn
                          </span>
                        </div>

                        <div className="nav-grid-scroll exam-nav-grid">
                          {examQuestions.map((q, idx) => {
                            const isAnswered = !!examAnswers[q.id];
                            const isCurrent = idx === examCurrentIndex;
                            const isBookmarked = examBookmarks.has(q.id);

                            let chipClass = 'nav-chip';
                            if (isCurrent) chipClass += ' chip-current';
                            else if (isAnswered) chipClass += ' chip-correct';
                            if (isBookmarked) chipClass += ' chip-bookmarked';

                            return (
                              <button
                                key={q.id}
                                className={chipClass}
                                onClick={() => {
                                  playClickSound();
                                  setExamCurrentIndex(idx);
                                }}
                              >
                                {idx + 1}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Exam Results / Victory Screen with Motion Rank Badge */}
            {examStatus === 'result' && (
              <div>
                {!reviewMode ? (
                  <div className="result-card">
                    {/* Rank Crest Badge with Motion Spring */}
                    <motion.div
                      initial={{ scale: 0.3, rotate: -15, opacity: 0 }}
                      animate={{ scale: 1, rotate: 0, opacity: 1 }}
                      transition={{ type: 'spring', damping: 15, stiffness: 220 }}
                      className={`rank-crest-wrap ${examRankInfo.class}`}
                    >
                      <span className="rank-letter">{examRankInfo.rank}</span>
                      <span className="rank-title">{examRankInfo.title}</span>
                    </motion.div>

                    <h2>BẢNG TỔNG KẾT BÀI THI</h2>
                    
                    {/* EXP Reward Banner */}
                    <div className="exp-reward-banner">
                      <Sparkles size={18} />
                      <span>+{examEarnedExp} EXP Kinh Nghiệm Đã Nhận!</span>
                    </div>

                    <div className="stats-grid">
                      <div className="stat-box">
                        <span className="stat-value" style={{ color: 'var(--success)' }}>
                          {examStats.correct} / 50
                        </span>
                        <span className="stat-label">Số câu trả lời đúng</span>
                      </div>
                      <div className="stat-box">
                        <span className="stat-value" style={{ color: 'var(--error)' }}>
                          {50 - examStats.correct} / 50
                        </span>
                        <span className="stat-label">Số câu sai hoặc bỏ trống</span>
                      </div>
                      <div className="stat-box">
                        <span className="stat-value">
                          {formatTime(60 * 60 - timeLeft)}
                        </span>
                        <span className="stat-label">Thời gian hoàn thành</span>
                      </div>
                      <div className="stat-box">
                        <span className="stat-value" style={{ color: 'var(--primary)' }}>
                          {examStats.score} / 10
                        </span>
                        <span className="stat-label">Điểm số đạt được</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                      <button
                        className="btn-nav btn-nav-primary"
                        style={{ padding: '0.8rem 2rem', fontSize: '1rem' }}
                        onClick={() => {
                          playClickSound();
                          setReviewMode(true);
                        }}
                      >
                        <HelpCircle size={18} />
                        Xem Lời Giải Chi Tiết 50 Câu
                      </button>

                      {50 - examStats.correct > 0 && (
                        <button
                          className="btn-nav"
                          style={{
                            padding: '0.8rem 2rem',
                            fontSize: '1rem',
                            backgroundColor: 'rgba(239, 68, 68, 0.15)',
                            borderColor: 'var(--error)',
                            color: 'var(--error)'
                          }}
                          onClick={() => {
                            playClickSound();
                            setMode('study');
                            setOnlyWrong(true);
                            setOnlyBookmarked(false);
                            setSelectedChapter('all');
                            setSelectedTopic('all');
                            setCurrentIndex(0);
                            setShowExplanation(false);
                          }}
                        >
                          <RotateCcw size={18} />
                          Luyện Tập Lại {50 - examStats.correct} Câu Sai Này
                        </button>
                      )}

                      <button
                        className="btn-nav"
                        style={{ padding: '0.8rem 2rem', fontSize: '1rem' }}
                        onClick={startExam}
                      >
                        <RotateCcw size={18} />
                        Thi Đề Mới (50 Câu Khác)
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Review Mode for Exam */
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                      <div>
                        <h3>XEM LẠI BÀI THI ({examStats.correct}/50 CÂU ĐÚNG)</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                          Màu xanh: Đáp án đúng &bull; Màu đỏ: Đáp án bạn đã chọn sai &bull; Kèm giải thích giáo trình
                        </p>
                      </div>
                      <button
                        className="btn-nav"
                        onClick={() => {
                          playClickSound();
                          setReviewMode(false);
                        }}
                      >
                        Quay lại bảng điểm
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                      {examQuestions.map((q, idx) => {
                        const userSelected = examAnswers[q.id] || [];
                        const isCorrect =
                          userSelected.length === q.correctAnswers.length &&
                          userSelected.every(ans => q.correctAnswers.includes(ans));

                        return (
                          <div
                            key={q.id}
                            className="question-card"
                            style={{
                              borderLeft: `5px solid ${isCorrect ? 'var(--success)' : 'var(--error)'}`
                            }}
                          >
                            <div className="card-top">
                              <div className="meta-tags">
                                <span className="tag-chapter">CÂU {idx + 1} / 50</span>
                                <span className="tag-topic">{q.chapterTitle.split(':')[0]}</span>
                                <span className="tag-topic">{q.pageReference}</span>
                                {isCorrect ? (
                                  <span style={{ color: 'var(--success)', fontWeight: 800, fontSize: '0.85rem' }}>
                                    ✓ ĐÚNG (+10 EXP)
                                  </span>
                                ) : (
                                  <span style={{ color: 'var(--error)', fontWeight: 800, fontSize: '0.85rem' }}>
                                    ✕ SAI (Bạn chọn: {userSelected.join(', ') || 'Chưa chọn'})
                                  </span>
                                )}
                              </div>

                              <button
                                className={`btn-bookmark ${bookmarks.has(q.id) ? 'bookmarked' : ''}`}
                                onClick={() => toggleBookmark(q.id)}
                              >
                                <Bookmark size={15} fill={bookmarks.has(q.id) ? 'currentColor' : 'none'} />
                                Lưu vào câu hỏi khó
                              </button>
                            </div>

                            <h3 className="question-text">{q.question}</h3>

                            <div className="options-grid">
                              {q.options.map((opt) => {
                                const isAnsCorrect = q.correctAnswers.includes(opt.id);
                                const isUserPicked = userSelected.includes(opt.id);

                                let stateClass = '';
                                if (isAnsCorrect && isUserPicked) stateClass = 'state-correct';
                                else if (!isAnsCorrect && isUserPicked) stateClass = 'state-wrong';
                                else if (isAnsCorrect && !isUserPicked) stateClass = 'state-revealed-correct';

                                return (
                                  <div key={opt.id} className={`option-btn ${stateClass}`} style={{ cursor: 'default' }}>
                                    <div className="option-left">
                                      <div className="option-badge">
                                        {isAnsCorrect ? <Check size={18} /> : isUserPicked ? <X size={18} /> : opt.id}
                                      </div>
                                      <span className="option-text">{opt.text}</span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {/* Explanation Card */}
                            <div className="explanation-card">
                              <div className="exp-title-row">
                                <HelpCircle size={18} />
                                <span>Trích dẫn {q.textbook || currentSubject.textbook} - {q.pageReference}</span>
                              </div>
                              <p className="explanation-body" style={{ marginTop: '0.5rem' }}>
                                {q.explanation}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* Confirmation Modal to Submit Exam */}
      {showSubmitConfirm && (
        <div className="modal-overlay" onClick={() => setShowSubmitConfirm(false)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 15 }}
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={22} color="var(--warning)" />
              Xác nhận nộp bài thi?
            </h3>
            <p>
              Bạn đã hoàn thành <strong>{Object.keys(examAnswers).length}</strong> trên tổng số <strong>50</strong> câu hỏi.
              {50 - Object.keys(examAnswers).length > 0 && (
                <span style={{ color: 'var(--error)', display: 'block', marginTop: '0.5rem', fontWeight: 600 }}>
                  Lưu ý: Còn {50 - Object.keys(examAnswers).length} câu chưa chọn đáp án!
                </span>
              )}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
              <button
                className="btn-nav"
                onClick={() => {
                  playClickSound();
                  setShowSubmitConfirm(false);
                }}
              >
                Tiếp tục làm bài
              </button>
              <button
                className="btn-submit-exam"
                onClick={finishExam}
              >
                Đồng ý nộp bài
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Badges / Achievements Modal with Motion */}
      {showBadgesModal && (
        <div className="modal-overlay" onClick={() => setShowBadgesModal(false)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Trophy size={22} color="#f59e0b" /> {currentSubject.badgeTitle} ({unlockedBadges.size}/{BADGES.length})
              </h3>
              <button
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                onClick={() => setShowBadgesModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="badges-grid">
              {BADGES.map((b) => {
                const isUnlocked = unlockedBadges.has(b.id);
                return (
                  <div key={b.id} className={`badge-card ${isUnlocked ? 'unlocked' : 'locked'}`}>
                    <div className="badge-icon-box">
                      {isUnlocked ? (
                        b.icon === 'zap' ? <Zap size={22} /> :
                        b.icon === 'flame' ? <Flame size={22} /> :
                        b.icon === 'crown' ? <Crown size={22} /> :
                        b.icon === 'star' ? <Star size={22} /> :
                        b.icon === 'award' ? <Award size={22} /> :
                        b.icon === 'shield' ? <ShieldCheck size={22} /> :
                        b.icon === 'bookmark' ? <Bookmark size={22} /> :
                        <Trophy size={22} />
                      ) : (
                        <Lock size={20} />
                      )}
                    </div>
                    <div className="badge-info">
                      <h4>{b.title}</h4>
                      <p>{b.desc}</p>
                      <span className="badge-status-tag">
                        {isUnlocked ? '✓ ĐÃ ĐẠT' : 'CHƯA MỞ KHÓA'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ textAlign: 'right', marginTop: '0.5rem' }}>
              <button
                className="btn-nav btn-nav-primary"
                onClick={() => setShowBadgesModal(false)}
              >
                Đóng
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Keyboard Shortcuts Modal */}
      {showShortcutsModal && (
        <div className="modal-overlay" onClick={() => setShowShortcutsModal(false)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Keyboard size={20} /> Phím Tắt Hỗ Trợ
              </h3>
              <button
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                onClick={() => setShowShortcutsModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.35rem' }}>
                📱 Thao Tác Cảm Ứng (Điện Thoại)
              </div>
              <div className="shortcut-row">
                <span>Vuốt sang trái (←)</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-sub)' }}>Chuyển câu tiếp</span>
              </div>
              <div className="shortcut-row">
                <span>Vuốt sang phải (→)</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-sub)' }}>Quay lại câu trước</span>
              </div>
              <div className="shortcut-row">
                <span>Chạm vào đáp án A, B, C, D</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-sub)' }}>Chọn & xem giải thích</span>
              </div>
              <div className="shortcut-row">
                <span>Nút "Ma trận câu" hoặc Nút Nổi</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-sub)' }}>Mở bảng nhảy nhanh câu hỏi</span>
              </div>

              <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.35rem', marginTop: '0.5rem' }}>
                ⌨️ Phím Tắt Bàn Phím (Máy Tính)
              </div>
              <div className="shortcut-row">
                <span>Chọn đáp án A, B, C, D</span>
                <div>
                  <span className="kbd-badge">A</span> <span className="kbd-badge">B</span> <span className="kbd-badge">C</span> <span className="kbd-badge">D</span> hoặc <span className="kbd-badge">1</span>-<span className="kbd-badge">4</span>
                </div>
              </div>
              <div className="shortcut-row">
                <span>Chuyển câu hỏi trước / sau</span>
                <div>
                  <span className="kbd-badge">←</span> <span className="kbd-badge">→</span> hoặc <span className="kbd-badge">,</span> <span className="kbd-badge">.</span> hoặc <span className="kbd-badge">J</span> / <span className="kbd-badge">K</span>
                </div>
              </div>
              <div className="shortcut-row">
                <span>Đánh dấu (Bookmark) câu hỏi</span>
                <span className="kbd-badge">M</span>
              </div>
              <div className="shortcut-row">
                <span>Ẩn / Hiện giải thích chi tiết</span>
                <span className="kbd-badge">Space</span>
              </div>
              <div className="shortcut-row">
                <span>Làm lại (reset) câu hỏi hiện tại</span>
                <span className="kbd-badge">R</span>
              </div>
              <div className="shortcut-row">
                <span>Mở hộp phím tắt trợ giúp</span>
                <span className="kbd-badge">?</span>
              </div>
              <div className="shortcut-row">
                <span>Đóng cửa sổ modal / hủy</span>
                <span className="kbd-badge">Esc</span>
              </div>

              <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.35rem', marginTop: '0.5rem' }}>
                🗂️ Phím Tắt Quizlet (Thẻ Ghi Nhớ & Làm Đề Nhanh)
              </div>
              <div className="shortcut-row">
                <span>Chọn nhanh đáp án (Làm Đề Nhanh)</span>
                <div>
                  <span className="kbd-badge">A</span> <span className="kbd-badge">B</span> <span className="kbd-badge">C</span> <span className="kbd-badge">D</span> hoặc <span className="kbd-badge">1</span>-<span className="kbd-badge">4</span>
                </div>
              </div>
              <div className="shortcut-row">
                <span>Làm lại câu hiện tại</span>
                <span className="kbd-badge">R</span>
              </div>
              <div className="shortcut-row">
                <span>Lật thẻ xem đáp án ngay (Thẻ Lật)</span>
                <div>
                  <span className="kbd-badge">Space</span> hoặc <span className="kbd-badge">Enter</span>
                </div>
              </div>
              <div className="shortcut-row">
                <span>Chuyển thẻ trước / sau</span>
                <div>
                  <span className="kbd-badge">←</span> <span className="kbd-badge">→</span> hoặc <span className="kbd-badge">,</span> <span className="kbd-badge">.</span> hoặc <span className="kbd-badge">J</span> / <span className="kbd-badge">K</span>
                </div>
              </div>
              <div className="shortcut-row">
                <span>Trộn thẻ ngẫu nhiên</span>
                <span className="kbd-badge">S</span>
              </div>
              <div className="shortcut-row">
                <span>Đổi thứ tự học (Mạch Logic 🧠 / Gốc src 📄)</span>
                <span className="kbd-badge">O</span>
              </div>
            </div>

            <div style={{ textAlign: 'right', marginTop: '0.5rem' }}>
              <button
                className="btn-nav btn-nav-primary"
                onClick={() => setShowShortcutsModal(false)}
              >
                Đã hiểu
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Floating Gamified Toast Notification with Motion */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 35, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="gamify-toast"
          >
            <Sparkles size={24} color="#facc15" />
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{toast.title}</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>{toast.subtitle}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Matrix Trigger for Mobile Learners */}
      {(mode === 'study' || mode === 'quizlet') && (mode === 'quizlet' ? currentQuizletQ : currentQ) && (
        <button
          className="mobile-floating-matrix-btn"
          onClick={() => {
            playClickSound();
            setShowMobileMatrixModal(true);
          }}
          title="Mở ma trận câu hỏi"
        >
          <BookOpen size={16} />
          <span>Câu #{(mode === 'quizlet' ? currentQuizletQ : currentQ)?.id} / {rawQuestions.length} 📑</span>
        </button>
      )}

      {/* Mobile Matrix Navigator Bottom Sheet Modal */}
      {showMobileMatrixModal && (
        <div className="modal-overlay" onClick={() => setShowMobileMatrixModal(false)}>
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="modal-content mobile-matrix-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.05rem' }}>
                <BookOpen size={20} color="var(--primary)" />
                Bảng Câu Hỏi ({filteredQuestions.length} câu)
              </h3>
              <button
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                onClick={() => setShowMobileMatrixModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            {/* Quick Stats in Mobile Modal */}
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.4rem' }}>
              <div className="stat-box" style={{ padding: '0.4rem', textAlign: 'center' }}>
                <span className="stat-value" style={{ fontSize: '1.05rem', color: 'var(--primary)' }}>{studyStats.answeredCount}</span>
                <span className="stat-label" style={{ fontSize: '0.65rem' }}>Đã làm</span>
              </div>
              <div className="stat-box" style={{ padding: '0.4rem', textAlign: 'center' }}>
                <span className="stat-value" style={{ fontSize: '1.05rem', color: 'var(--success)' }}>{studyStats.correctCount}</span>
                <span className="stat-label" style={{ fontSize: '0.65rem' }}>Đúng</span>
              </div>
              <div
                className="stat-box"
                style={{ padding: '0.4rem', textAlign: 'center', cursor: 'pointer' }}
                onClick={() => {
                  setOnlyWrong(true);
                  setOnlyBookmarked(false);
                  setCurrentIndex(0);
                  setShowMobileMatrixModal(false);
                  playClickSound();
                }}
                title="Bấm để lọc ôn tập câu sai"
              >
                <span className="stat-value" style={{ fontSize: '1.05rem', color: 'var(--error)' }}>{wrongQuestions.size}</span>
                <span className="stat-label" style={{ fontSize: '0.65rem' }}>Sai (Ôn)</span>
              </div>
              <div className="stat-box" style={{ padding: '0.4rem', textAlign: 'center' }}>
                <span className="stat-value" style={{ fontSize: '1.05rem', color: 'var(--bookmark)' }}>{bookmarks.size}</span>
                <span className="stat-label" style={{ fontSize: '0.65rem' }}>Ghim</span>
              </div>
            </div>

            {/* Question Chips Grid in Mobile Modal */}
            <div className="nav-grid-scroll mobile-nav-grid">
              {(mode === 'quizlet' ? quizletQuestions : filteredQuestions).map((q, idx) => {
                const ans = studyAnswers[q.id];
                const isCurrent = mode === 'quizlet' ? idx === safeQuizletIndex : idx === safeCurrentIndex;
                const isBookmarked = bookmarks.has(q.id);
                const hasWrong = wrongQuestions.has(q.id);

                let chipClass = 'nav-chip';
                if (isCurrent) chipClass += ' chip-current';
                else if (ans && ans.isCorrect) chipClass += ' chip-correct';
                else if (ans && !ans.isCorrect) chipClass += ' chip-wrong';
                if (isBookmarked) chipClass += ' chip-bookmarked';
                if (hasWrong) chipClass += ' chip-has-wrong';

                return (
                  <button
                    key={q.id}
                    className={chipClass}
                    onClick={() => {
                      playClickSound();
                      if (mode === 'quizlet') {
                        setQuizletIndex(idx);
                        if (!quizletAutoReveal) setQuizletFlipped(false);
                      } else {
                        setCurrentIndex(idx);
                        setShowExplanation(false);
                      }
                      setShowMobileMatrixModal(false);
                    }}
                  >
                    {q.id}
                  </button>
                );
              })}
            </div>

            <div style={{ textAlign: 'right', marginTop: '0.25rem' }}>
              <button
                className="btn-nav btn-nav-primary"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => setShowMobileMatrixModal(false)}
              >
                Đóng
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
