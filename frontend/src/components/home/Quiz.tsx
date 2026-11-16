'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import Image from 'next/image';
import { useHomepage, useCopy } from '@/components/providers/HomepageProvider';
import { getQuizResult, mediaUrl } from '@/lib/api';
import type { HomeSection, QuizAnswers, QuizResult } from '@/lib/homepage';
import { LegalIcon } from '@/components/ui/LegalIcon';
import { LeadForm } from '@/components/forms/LeadForm';

// Keep Firefox from restoring navigation-button disabled states before hydration.
const buttonStateAttributes = { autoComplete: 'off' };

export function HomeQuiz({ section }: { section: HomeSection }) {
  const data = useHomepage(); const t = useCopy(); const questions = data?.questions || [];
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [direction, setDirection] = useState(1);
  const [animated, setAnimated] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const lock = useRef(false);
  const focusPending = useRef(false);
  const questionRef = useRef<HTMLLegendElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const hintId = useId();
  const q = questions[step];

  useEffect(() => {
    if (!focusPending.current) return;
    focusPending.current = false;
    const target = result ? resultRef.current : questionRef.current;
    target?.focus({ preventScroll: true });
    if (target) {
      const bounds = target.getBoundingClientRect();
      if (bounds.top < 120 || bounds.bottom > window.innerHeight - 100) target.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  }, [step, result, reduceMotion]);

  if (!q) return null;
  const selected = Array.isArray(answers[q.key]) ? answers[q.key] as string[] : answers[q.key] ? [answers[q.key] as string] : [];
  const position = result ? questions.length : step + 1;
  function goTo(index: number) {
    setTransitioning(!reduceMotion);
    setDirection(index < step ? -1 : 1); setAnimated(true); setError(false);
    focusPending.current = true; setStep(index);
  }
  async function next() {
    if (lock.current || !selected.length) return;
    if (step < questions.length - 1) { goTo(step + 1); return; }
    lock.current = true; setLoading(true); setError(false);
    try {
      const token = data?.version === 'draft' ? new URLSearchParams(window.location.search).get('token') || undefined : undefined;
      const value = await getQuizResult(answers, token);
      focusPending.current = true; setResult(value);
      try { sessionStorage.setItem('quiz_context', JSON.stringify(Object.fromEntries(value.summary.map(x => [x.key, x.answer])))); } catch {}
    } catch { setError(true); } finally { lock.current = false; setLoading(false); }
  }
  return (
    <section id={section.key} className="p-section p-section-tint">
      <div className="p-container">
        <header className="p-section-heading p-quiz-heading"><div><p className="p-section-eyebrow">{t('quiz.eyebrow')}</p><h2>{section.title}</h2><p>{section.subtitle}</p>{section.image && <Image src={mediaUrl(section.image)!} alt={section.image_alt} width={400} height={220} className="p-side-image" />}</div></header>
        <motion.div className="p-quiz" data-result={!!result} initial={false} whileInView={reduceMotion ? undefined : { opacity: [0, 1] }} viewport={{ once: true, amount: .1 }} transition={{ duration: .5, ease: [.22, 1, .36, 1] }}>
          <aside className="p-quiz-guide">
            <div className="p-feature-icons"><span className="p-icon-well"><LegalIcon name="memo-search" size={28} /></span></div>
            <h3>{t('quiz.guide_title')}</h3>
            <span className="p-quiz-time"><LegalIcon name="clock" size={16} />{t('quiz.time')}</span>
            <ol className="p-quiz-steps" aria-label={t('quiz.steps')}>
              {questions.map((question, index) => {
                const value = answers[question.key]; const complete = Array.isArray(value) ? value.length > 0 : !!value;
                return <li key={question.key} aria-current={!result && index === step ? 'step' : undefined} data-complete={complete}><span className="p-quiz-step-number" aria-hidden="true">{complete ? <LegalIcon name="memo-check-circle" size={18} /> : String(index + 1).padStart(2, '0')}</span><span>{t(`quiz.topic.${question.key}`)}</span></li>;
              })}
            </ol>
            <p className="p-quiz-guide-note">{t('quiz.guide_note')}</p>
          </aside>
          <div className="p-quiz-main" aria-busy={loading}>
            <div className="p-quiz-progress"><div><span>{result ? t('quiz.ready') : t('quiz.step')}</span><strong>{position}<span> / {questions.length}</span></strong></div><div className="p-quiz-progress-track" role="progressbar" aria-label={t('quiz.progress')} aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={position}><motion.span initial={false} animate={{ scaleX: position / questions.length }} transition={{ duration: reduceMotion ? 0 : .4, ease: [.22, 1, .36, 1] }} /></div></div>
            {result ? (
              <motion.div initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : .3 }}>
                <div className="p-quiz-result">
                  <div className="p-result-label p-feature-icons"><span className="p-icon-well"><LegalIcon name="memo-list-shield" size={24} /></span>{t('quiz.result')}</div>
                  <h3 ref={resultRef} tabIndex={-1}>{result.title}</h3><p>{result.text}</p>
                  {result.pricing && <div className="p-quiz-pricing">
                    <span className="p-quiz-price-label">{t('quiz.price_label')}</span>
                    {result.pricing.minimum && <p className="p-quiz-price-individual">{t('quiz.price_individual')}</p>}
                    {result.pricing.amount_rub === null
                      ? <p className="p-quiz-price-consultation">{t('quiz.price_consultation')}</p>
                      : <strong className="p-quiz-price">{new Intl.NumberFormat('ru-RU').format(result.pricing.amount_rub)} ₽</strong>}
                    <p className="p-quiz-price-benefit"><LegalIcon name="calendar" size={20} />{t('hero.installments')}</p>
                    <p className="p-quiz-price-benefit"><LegalIcon name="messages-text" size={20} />{t('hero.free_consultation')}</p>
                  </div>}
                  <h4>{t('quiz.summary')}</h4><dl className="p-answer-summary">{result.summary.map(x => <div key={x.key}><dt>{x.question}</dt><dd>{x.answer}</dd></div>)}</dl>
                  <p className="p-info-note">{result.note}</p><button type="button" className="p-text-button" onClick={() => { setResult(null); goTo(0); }}>{t('quiz.edit')}</button>
                </div>
                <div className="p-quiz-form"><h3>{t('quiz.send')}</h3><p>{t('quiz.attach')}</p><LeadForm quiz={result} /></div>
              </motion.div>
            ) : (
              <>
                <motion.fieldset key={q.key} className="p-quiz-question" disabled={loading || transitioning} aria-describedby={hintId} initial={animated && !reduceMotion ? { opacity: 0, x: direction * 14 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: reduceMotion ? 0 : .25, ease: [.22, 1, .36, 1] }} onAnimationComplete={() => setTransitioning(false)}>
                  <legend ref={questionRef} tabIndex={-1}>{q.title}</legend>
                  <p className="p-quiz-hint" id={hintId}>{q.hint || t(q.multiple ? 'quiz.multiple' : 'quiz.single')}</p>
                  <div className="p-quiz-options">{q.options.map(option => <label className={selected.includes(option.code) ? 'selected' : ''} key={option.code}><input type={q.multiple ? 'checkbox' : 'radio'} name={q.key} value={option.code} checked={selected.includes(option.code)} onChange={() => {
                    setAnswers(previous => {
                      let value: string | string[] = option.code;
                      if (q.multiple) {
                        const current = Array.isArray(previous[q.key]) ? previous[q.key] as string[] : [];
                        value = option.exclusive ? [option.code] : current.includes(option.code) ? current.filter(x => x !== option.code) : [...current.filter(x => !q.options.find(o => o.code === x)?.exclusive), option.code];
                      }
                      return { ...previous, [q.key]: value };
                    }); setError(false);
                  }} /><span>{option.label}</span></label>)}</div>
                </motion.fieldset>
                {error && <p className="p-field-error" role="alert">{t('quiz.error')}</p>}
                <div className="p-quiz-navigation"><button {...buttonStateAttributes} type="button" className="p-button p-button-outline" disabled={step === 0 || loading || transitioning} onClick={() => goTo(step - 1)}><LegalIcon name="angle-down-circle" size={20} className="p-quiz-back-icon" />{t('quiz.back')}</button><button {...buttonStateAttributes} type="button" className="p-button" disabled={!selected.length || loading || transitioning} onClick={next}>{loading && <span className="p-quiz-spinner" aria-hidden="true" />}<span>{loading ? t('quiz.loading') : step === questions.length - 1 ? t('quiz.show_result') : t('quiz.next')}</span>{!loading && <LegalIcon name={step === questions.length - 1 ? 'memo-list-check-circle' : 'angle-down-circle'} size={20} className={step === questions.length - 1 ? '' : 'p-quiz-next-icon'} />}</button></div>
                <p className="p-quiz-next-note">{t('quiz.guide_note')}</p>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
