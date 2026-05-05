import { Platform } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Question } from '../types';

const escapeHtml = (text: string): string => {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .replace(/\n/g, '<br>');
};

const sanitizeFileName = (value: string) =>
  value
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 80) || 'quizmind-solution';

export const buildQuizSolutionPdfHtml = (
  questions: Question[],
  difficulty: string,
  title: string
): string => {
  const safeTitle = escapeHtml(title);
  const safeDifficulty = escapeHtml(difficulty);
  const fileTitle = `${sanitizeFileName(title)}-solution`;

  const questionsHtml = questions
    .map((q, i) => {
      const questionText = escapeHtml(q.question);
      const explanation = escapeHtml(q.explanation || 'No explanation available');

      let optionsHtml = '';
      if (q.type === 'mcq' && q.options) {
        optionsHtml = `
          <div class="options-grid">
            ${q.options
              .map((opt, j) => {
                const optionText = escapeHtml(opt);
                const isCorrect = opt === q.correct_answer;
                return `
                  <div class="option ${isCorrect ? 'correct' : ''}">
                    <span class="option-letter">${['A', 'B', 'C', 'D'][j] ?? ''}</span>
                    ${optionText}
                    ${isCorrect ? '<span class="correct-mark">&#10003;</span>' : ''}
                  </div>
                `;
              })
              .join('')}
          </div>
        `;
      }

      if (q.type === 'true_false') {
        optionsHtml = `
          <div class="tf-options">
            <div class="tf-option ${q.correct_answer === 'True' ? 'correct' : ''}">&#10003; True</div>
            <div class="tf-option ${q.correct_answer === 'False' ? 'correct' : ''}">&#10007; False</div>
          </div>
        `;
      }

      if (q.type === 'fill_blank') {
        optionsHtml = `
          <div class="fill-answer">&#10003; Answer: ${escapeHtml(q.correct_answer)}</div>
        `;
      }

      return `
        <div class="question-card">
          <div class="question-header">
            <div class="q-number">${i + 1}</div>
            <div class="q-text">${questionText}</div>
          </div>
          ${optionsHtml}
          <div class="explanation">
            <span class="explanation-icon">&#128161;</span>
            ${explanation}
          </div>
        </div>
      `;
    })
    .join('');

  const answerKeyHtml = questions
    .map((q, i) => {
      let answer = '';
      if (q.type === 'mcq' && q.options) {
        const idx = q.options.indexOf(q.correct_answer);
        answer = ['A', 'B', 'C', 'D'][idx] || q.correct_answer;
      } else {
        answer = escapeHtml(q.correct_answer);
      }
      return `
        <div class="answer-key-item">
          <div class="num">Q${i + 1}</div>
          <div class="ans">${answer}</div>
        </div>
      `;
    })
    .join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${fileTitle}</title>
      <style>
        @page {
          size: A4;
          margin: 18mm;
        }

        * { margin: 0; padding: 0; box-sizing: border-box; }

        body {
          font-family: 'Helvetica Neue', Arial, sans-serif;
          color: #1a1a1a;
          background: white;
          padding: 40px;
        }

        .header {
          text-align: center;
          padding-bottom: 24px;
          border-bottom: 3px solid #1A73E8;
          margin-bottom: 32px;
        }
        .app-name {
          font-size: 13px;
          color: #1A73E8;
          font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 8px;
        }
        .quiz-title {
          font-size: 26px;
          font-weight: 800;
          color: #0D1B2A;
          margin-bottom: 12px;
        }
        .meta-row {
          display: flex;
          justify-content: center;
          gap: 24px;
          font-size: 13px;
          color: #666;
          flex-wrap: wrap;
        }
        .meta-badge {
          background: #f0f4ff;
          padding: 4px 12px;
          border-radius: 20px;
          color: #1A73E8;
          font-weight: 600;
        }

        .section-title {
          font-size: 18px;
          font-weight: 700;
          color: #0D1B2A;
          margin-bottom: 16px;
          padding-bottom: 8px;
          border-bottom: 2px solid #f0f0f0;
        }

        .question-card {
          border: 1px solid #e8ecf0;
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 16px;
          page-break-inside: avoid;
        }
        .question-card:nth-child(odd) {
          background: #fafbff;
        }

        .question-header {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 16px;
        }
        .q-number {
          background: #1A73E8;
          color: white;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 700;
          flex-shrink: 0;
        }
        .q-text {
          font-size: 15px;
          font-weight: 600;
          color: #1a1a1a;
          line-height: 1.5;
        }

        .options-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-bottom: 12px;
        }
        .option {
          padding: 10px 14px;
          border-radius: 8px;
          border: 1px solid #e0e0e0;
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .option-letter {
          font-weight: 700;
          color: #1A73E8;
          width: 18px;
        }
        .option.correct {
          background: #e8f8ee;
          border-color: #00C853;
          color: #006428;
        }
        .option.correct .option-letter {
          color: #00C853;
        }
        .correct-mark {
          margin-left: auto;
          color: #00C853;
          font-weight: 700;
        }

        .tf-options {
          display: flex;
          gap: 12px;
          margin-bottom: 12px;
        }
        .tf-option {
          flex: 1;
          padding: 10px;
          border-radius: 8px;
          border: 1px solid #e0e0e0;
          text-align: center;
          font-weight: 600;
          font-size: 14px;
        }
        .tf-option.correct {
          background: #e8f8ee;
          border-color: #00C853;
          color: #006428;
        }

        .fill-answer {
          background: #e8f8ee;
          border: 1px solid #00C853;
          border-radius: 8px;
          padding: 10px 14px;
          color: #006428;
          font-weight: 600;
          margin-bottom: 12px;
        }

        .explanation {
          background: #eff4ff;
          border-left: 3px solid #1A73E8;
          border-radius: 0 8px 8px 0;
          padding: 10px 14px;
          font-size: 13px;
          color: #444;
          line-height: 1.5;
        }
        .explanation-icon {
          font-weight: 700;
          color: #1A73E8;
          margin-right: 6px;
        }

        .answer-key {
          margin-top: 32px;
          padding: 24px;
          background: #f8f9ff;
          border-radius: 12px;
          border: 1px solid #e8e8ff;
          page-break-before: always;
        }
        .answer-key-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 8px;
          margin-top: 16px;
        }
        .answer-key-item {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 8px;
          text-align: center;
          font-size: 13px;
        }
        .answer-key-item .num {
          color: #1A73E8;
          font-weight: 700;
        }
        .answer-key-item .ans {
          color: #00C853;
          font-weight: 600;
          margin-top: 2px;
        }

        .footer {
          text-align: center;
          margin-top: 32px;
          padding-top: 16px;
          border-top: 1px solid #e0e0e0;
          font-size: 11px;
          color: #999;
        }

        @media print {
          html, body {
            background: white;
          }

          .question-card {
            page-break-inside: avoid;
          }

          .answer-key {
            page-break-before: always;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="app-name">QuizMind AI</div>
        <div class="quiz-title">${safeTitle} - Solution Guide</div>
        <div class="meta-row">
          <span class="meta-badge">Date: ${new Date().toLocaleDateString()}</span>
          <span class="meta-badge">${questions.length} Questions</span>
          <span class="meta-badge">Difficulty: ${safeDifficulty}</span>
        </div>
      </div>

      <div class="section-title">Questions &amp; Solutions</div>

      ${questionsHtml}

      <div class="answer-key">
        <div class="section-title">Answer Key</div>
        <div class="answer-key-grid">
          ${answerKeyHtml}
        </div>
      </div>

      <div class="footer">
        Generated by QuizMind AI |
        ${new Date().toLocaleDateString()} |
        All rights reserved
      </div>
    </body>
    </html>
  `;
};

const printHtmlInHiddenFrame = async (html: string): Promise<void> => {
  if (typeof document === 'undefined') {
    throw new Error('Browser printing is unavailable in this environment');
  }

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  await new Promise<void>((resolve, reject) => {
    let settled = false;

    const finish = () => {
      if (!settled) {
        settled = true;
        resolve();
      }
    };

    iframe.onload = finish;
    iframe.onerror = () => {
      if (!settled) {
        settled = true;
        reject(new Error('Failed to render quiz PDF document'));
      }
    };

    iframe.srcdoc = html;
    setTimeout(finish, 500);
  });

  const frameWindow = iframe.contentWindow;
  if (!frameWindow) {
    document.body.removeChild(iframe);
    throw new Error('Unable to open quiz PDF document');
  }

  frameWindow.focus();
  frameWindow.print();

  setTimeout(() => {
    if (document.body.contains(iframe)) {
      document.body.removeChild(iframe);
    }
  }, 1000);
};

export const downloadQuizSolutionPdf = async (
  questions: Question[],
  difficulty: string,
  title: string
): Promise<void> => {
  const html = buildQuizSolutionPdfHtml(questions, difficulty, title);

  if (Platform.OS === 'web') {
    await printHtmlInHiddenFrame(html);
    return;
  }

  const { uri } = await Print.printToFileAsync({
    html,
    base64: false,
  });

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    throw new Error('PDF sharing is not available on this device');
  }

  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    dialogTitle: 'Save Quiz Solution PDF',
    UTI: 'com.adobe.pdf',
  });
};
