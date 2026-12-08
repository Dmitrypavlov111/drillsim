// =========================================================================
// TASK-22: exams-engine.js — движок прохождения теста (Центр аттестации)
// -------------------------------------------------------------------------
// Логика:
//  • Берёт вопросы из window.ExamsData[role].questions;
//  • Показывает по одному вопросу в модалке #examQuestionModal;
//  • При клике на вариант ответа: если правильный — прибавляет балл;
//  • Переходит к следующему вопросу;
//  • Когда вопросы закончились: считает результат (например, 4 из 5 — «Сдал»,
//    порог сдачи — 80%);
//  • Если сдал — вызывает window.finishExam() (если она существует);
//  • Если не сдал — показывает модалку #examFailModal
//    («Экзамен не сдан, попробуйте еще раз»).
// =========================================================================
(function () {
    'use strict';

    var PASS_THRESHOLD = 0.8; // нужно минимум 80% правильных ответов

    var state = {
        role: null,
        questions: [],
        current: 0,
        score: 0,
        answered: false
    };

    function $(id) {
        return document.getElementById(id);
    }

    function show(el) {
        if (!el) return;
        el.classList.remove('hidden');
        el.classList.add('flex');
    }

    function hide(el) {
        if (!el) return;
        el.classList.remove('flex');
        el.classList.add('hidden');
    }

    // Открыть модалку вопроса и показать текущий вопрос
    function renderQuestion() {
        var modal = $('examQuestionModal');
        var q = state.questions[state.current];
        if (!q) {
            finishExamFlow();
            return;
        }

        state.answered = false;

        var curNum = $('examCurrentNum');
        var totalNum = $('examTotalNum');
        if (curNum) curNum.textContent = String(state.current + 1);
        if (totalNum) totalNum.textContent = String(state.questions.length);

        var qText = $('examQuestionText');
        if (qText) qText.textContent = q.q || '';

        var list = $('examOptionsList');
        if (!list) return;
        list.innerHTML = '';

        (q.a || []).forEach(function (optionText, idx) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'w-full text-left bg-slate-800 hover:bg-slate-700 border border-slate-600 ' +
                'text-white font-semibold py-3 px-4 rounded-xl transition';
            btn.textContent = optionText;
            btn.addEventListener('click', function () {
                selectAnswer(idx, btn, list);
            });
            list.appendChild(btn);
        });

        show(modal);
    }

    // Клик по варианту ответа
    function selectAnswer(idx, btn, list) {
        if (state.answered) return; // один ответ на вопрос
        state.answered = true;

        var q = state.questions[state.current];
        var isCorrect = (idx === q.correct);

        if (isCorrect) {
            state.score += 1;
            btn.classList.remove('border-slate-600');
            btn.classList.add('border-emerald-500', 'bg-emerald-600/30');
        } else {
            btn.classList.remove('border-slate-600');
            btn.classList.add('border-red-500', 'bg-red-600/30');
            // подсветить правильный вариант
            var correctIdx = Number(q.correct);
            var buttons = list.querySelectorAll('button');
            if (buttons[correctIdx]) {
                buttons[correctIdx].classList.remove('border-slate-600');
                buttons[correctIdx].classList.add('border-emerald-500', 'bg-emerald-600/30');
            }
        }

        // Небольшая пауза, чтобы пользователь увидел результат, затем следующий вопрос
        setTimeout(function () {
            state.current += 1;
            if (state.current < state.questions.length) {
                renderQuestion();
            } else {
                finishExamFlow();
            }
        }, 450);
    }

    // Подведение итогов
    function finishExamFlow() {
        var modal = $('examQuestionModal');
        var total = state.questions.length;
        var pct = total > 0 ? (state.score / total) * 100 : 0;
        var passed = pct >= PASS_THRESHOLD * 100;

        hide(modal);

        if (passed) {
            // Экзамен сдан — передаём управление существующей функции завершения
            if (typeof window.finishExam === 'function') {
                try {
                    window.finishExam({
                        role: state.role,
                        score: state.score,
                        total: total,
                        percent: Math.round(pct)
                    });
                } catch (e) {
                    console.error('finishExam error:', e);
                }
            } else {
                console.log('Экзамен сдан:', state.score, 'из', total);
            }
        } else {
            // Экзамен не сдан — показываем модалку провала
            var failScore = $('examFailScore');
            if (failScore) failScore.textContent = state.score + ' из ' + total;
            show($('examFailModal'));
        }

        state.role = null;
        state.questions = [];
        state.current = 0;
        state.score = 0;
        state.answered = false;
    }

    // Точка входа: запуск движка теста для роли
    window.startExamEngine = function (role) {
        if (!window.ExamsData || !window.ExamsData[role]) return;
        var questions = window.ExamsData[role].questions || [];
        if (!questions.length) return;

        state.role = role;
        state.questions = questions.slice();
        state.current = 0;
        state.score = 0;
        state.answered = false;

        hide($('examFailModal'));
        renderQuestion();
    };
})();
