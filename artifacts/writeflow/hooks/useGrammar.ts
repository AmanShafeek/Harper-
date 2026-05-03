export type ErrorType = 'grammar' | 'style' | 'warning' | 'clarity';

export interface GrammarError {
  id: string;
  index: number;
  length: number;
  word: string;
  type: ErrorType;
  message: string;
  suggestions: string[];
  rule: string;
  explanation: string;
}

interface GrammarRule {
  id: string;
  pattern: RegExp;
  type: ErrorType;
  message: (match: string) => string;
  suggestions: (match: string) => string[];
  explanation: string;
}

const RULES: GrammarRule[] = [
  {
    id: 'could-of',
    pattern: /\b(could|would|should|might|must)\s+of\b/gi,
    type: 'grammar',
    message: (m) => `"${m}" is incorrect`,
    suggestions: (m) => [m.replace(/\bof\b/, 'have')],
    explanation: 'Use "have" instead of "of" after modal verbs like could, would, should.',
  },
  {
    id: 'your-welcome',
    pattern: /\byour welcome\b/gi,
    type: 'grammar',
    message: () => '"your welcome" should be "you\'re welcome"',
    suggestions: () => ["you're welcome"],
    explanation: '"You\'re" is a contraction of "you are". "Your" is possessive.',
  },
  {
    id: 'its-vs-its',
    pattern: /\bits a\b|\bits the\b|\bits not\b|\bits been\b/gi,
    type: 'grammar',
    message: () => 'Did you mean "it\'s"?',
    suggestions: (m) => [m.replace(/^its/, "it's")],
    explanation: '"It\'s" is a contraction of "it is". "Its" shows possession.',
  },
  {
    id: 'alot',
    pattern: /\balot\b/gi,
    type: 'grammar',
    message: () => '"alot" is not a word',
    suggestions: () => ['a lot'],
    explanation: '"A lot" is two separate words.',
  },
  {
    id: 'recieve',
    pattern: /\brecieve\b/gi,
    type: 'grammar',
    message: () => 'Misspelling detected',
    suggestions: () => ['receive'],
    explanation: 'Remember: "i before e except after c". The correct spelling is "receive".',
  },
  {
    id: 'seperate',
    pattern: /\bseperate\b/gi,
    type: 'grammar',
    message: () => 'Misspelling detected',
    suggestions: () => ['separate'],
    explanation: 'The correct spelling is "separate" — think "separ-ate".',
  },
  {
    id: 'definately',
    pattern: /\bdefinately\b/gi,
    type: 'grammar',
    message: () => 'Misspelling detected',
    suggestions: () => ['definitely'],
    explanation: 'The correct spelling is "definitely" — it comes from "definite".',
  },
  {
    id: 'occured',
    pattern: /\boccured\b/gi,
    type: 'grammar',
    message: () => 'Misspelling detected',
    suggestions: () => ['occurred'],
    explanation: '"Occurred" has double c and double r.',
  },
  {
    id: 'accomodate',
    pattern: /\baccomodate\b/gi,
    type: 'grammar',
    message: () => 'Misspelling detected',
    suggestions: () => ['accommodate'],
    explanation: '"Accommodate" has double c and double m.',
  },
  {
    id: 'neccessary',
    pattern: /\bneccessary\b/gi,
    type: 'grammar',
    message: () => 'Misspelling detected',
    suggestions: () => ['necessary'],
    explanation: '"Necessary" has one c and double s.',
  },
  {
    id: 'there-is',
    pattern: /\bThere (is|are) (many|some|a few|several|numerous)\b/gi,
    type: 'style',
    message: (m) => `Weak construction: "${m}"`,
    suggestions: (m) => {
      const words = m.split(' ');
      return [`Consider restructuring to start with the subject`];
    },
    explanation: 'Starting with "There is/are" is a weak construction. Try restructuring to lead with the subject.',
  },
  {
    id: 'in-order-to',
    pattern: /\bin order to\b/gi,
    type: 'style',
    message: () => '"In order to" is wordy',
    suggestions: () => ['to'],
    explanation: '"In order to" can always be shortened to just "to".',
  },
  {
    id: 'due-to-the-fact',
    pattern: /\bdue to the fact that\b/gi,
    type: 'style',
    message: () => 'This phrase is overly wordy',
    suggestions: () => ['because'],
    explanation: '"Due to the fact that" is verbose. Replace it with "because".',
  },
  {
    id: 'at-this-point-in-time',
    pattern: /\bat this point in time\b/gi,
    type: 'style',
    message: () => 'Wordy phrase',
    suggestions: () => ['now', 'currently'],
    explanation: '"At this point in time" is unnecessarily verbose. Use "now" or "currently".',
  },
  {
    id: 'very-very',
    pattern: /\bvery very\b/gi,
    type: 'style',
    message: () => 'Redundant intensifier',
    suggestions: () => ['extremely', 'incredibly'],
    explanation: 'Using "very very" is redundant. Replace with a stronger single word.',
  },
  {
    id: 'passive-voice',
    pattern: /\b(was|were|is|are|been|being|be)\s+(written|created|done|made|given|taken|seen|found|used|called|known|thought|said|shown)\b/gi,
    type: 'clarity',
    message: () => 'Passive voice detected',
    suggestions: () => ['Consider using active voice'],
    explanation: 'Passive voice can make writing feel indirect. Active voice is usually clearer and more direct.',
  },
  {
    id: 'double-space',
    pattern: /  +/g,
    type: 'warning',
    message: () => 'Double space detected',
    suggestions: () => [' '],
    explanation: 'Remove the extra space.',
  },
  {
    id: 'exclamation-overuse',
    pattern: /!{2,}/g,
    type: 'style',
    message: () => 'Multiple exclamation marks',
    suggestions: () => ['!'],
    explanation: 'Multiple exclamation marks reduce the impact. One is usually sufficient.',
  },
];

let _idCounter = 0;
function nextId(): string {
  return `err_${Date.now()}_${_idCounter++}`;
}

export function checkGrammar(text: string): GrammarError[] {
  const errors: GrammarError[] = [];
  const seenRanges: Array<[number, number]> = [];

  for (const rule of RULES) {
    const re = new RegExp(rule.pattern.source, rule.pattern.flags);
    let match: RegExpExecArray | null;
    while ((match = re.exec(text)) !== null) {
      const start = match.index;
      const end = start + match[0].length;

      // Skip if overlapping with existing error
      const overlaps = seenRanges.some(([s, e]) => start < e && end > s);
      if (overlaps) continue;

      seenRanges.push([start, end]);
      errors.push({
        id: nextId(),
        index: start,
        length: match[0].length,
        word: match[0],
        type: rule.type,
        message: rule.message(match[0]),
        suggestions: rule.suggestions(match[0]),
        rule: rule.id,
        explanation: rule.explanation,
      });
    }
  }

  // Check long sentences
  const sentences = text.split(/[.!?]+/);
  let offset = 0;
  for (const sentence of sentences) {
    const words = sentence.trim().split(/\s+/).filter(Boolean);
    if (words.length > 45) {
      errors.push({
        id: nextId(),
        index: offset,
        length: sentence.length,
        word: sentence.trim().substring(0, 40) + '...',
        type: 'clarity',
        message: 'Sentence is too long',
        suggestions: ['Try splitting into two shorter sentences'],
        rule: 'long-sentence',
        explanation: 'Sentences over 40 words are hard to read. Consider breaking them into shorter ones.',
      });
    }
    offset += sentence.length + 1;
  }

  return errors.sort((a, b) => a.index - b.index);
}

export function calculateWritingScore(text: string, errors: GrammarError[]): {
  overall: number;
  grammar: number;
  clarity: number;
  style: number;
  readability: number;
} {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words === 0) return { overall: 0, grammar: 0, clarity: 0, style: 0, readability: 0 };

  const grammarErrors = errors.filter(e => e.type === 'grammar').length;
  const clarityErrors = errors.filter(e => e.type === 'clarity').length;
  const styleErrors = errors.filter(e => e.type === 'style').length;

  const grammar = Math.max(0, 100 - grammarErrors * 10);
  const clarity = Math.max(0, 100 - clarityErrors * 8);
  const style = Math.max(0, 100 - styleErrors * 6);
  const readability = Math.min(100, 60 + Math.min(words / 10, 40));

  const overall = Math.round((grammar + clarity + style + readability) / 4);

  return { overall, grammar, clarity, style, readability };
}
