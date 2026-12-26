import type { GoldenRule } from './golden-rules-curriculum';

/** Marks one practice answer. Spoken answers are compared word by word. */
export function checkRuleAnswer(question: GoldenRule['practiceQuestions'][number], selectedAnswer?: string | null, spokenTranscript?: string | null) {
  let isCorrect = false;
  let score = 0;
  let feedbackHindi = '';
  let recognizedText = '';

  if (question.type === 'speech_translation') {
    recognizedText = (spokenTranscript || selectedAnswer || '').trim().toLowerCase();
    const targetClean = question.targetEnglish.trim().toLowerCase().replace(/[.,?!]/g, '');
    const recognizedClean = recognizedText.replace(/[.,?!]/g, '');

    // Word overlap matching & pronoun tolerance
    const targetWords = targetClean.split(/\s+/);
    const spokenWords = recognizedClean.split(/\s+/);
    const matches = targetWords.filter((w) => spokenWords.includes(w)).length;
    const accuracy = Math.round((matches / targetWords.length) * 100);

    // Accept if > 60% overlap or exact phrase match
    if (accuracy >= 60 || recognizedClean.includes(targetClean)) {
      isCorrect = true;
      score = Math.max(accuracy, 85);
      feedbackHindi = `शाबाश! आपने वाक्य के ज़्यादातर शब्द बोल दिए।`;
    } else {
      isCorrect = false;
      score = accuracy;
      feedbackHindi = `थोड़ा और प्रयास कीजिए। सही वाक्य है: "${question.targetEnglish}"। दोबारा बोलकर देखिए!`;
    }
  } else {
    // MCQ or Fill-in-the-blank
    recognizedText = selectedAnswer || '';
    isCorrect =
      recognizedText.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase();
    score = isCorrect ? 100 : 0;
    feedbackHindi = isCorrect
      ? `बिल्कुल सही जवाब! ${question.explanationHindi}`
      : `ध्यान से देखिए: ${question.hintHindi}. सही उत्तर है: "${question.correctAnswer}".`;
  }
  return { isCorrect, score, feedbackHindi, recognizedText };
}
