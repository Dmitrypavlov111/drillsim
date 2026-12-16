window.ExamState = { role: '', questions: [], current: 0, score: 0 };

window.startExamEngine = function(role) {
    const saved = localStorage.getItem('drillsim_exam_progress');
    if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.role === role && parsed.current > 0) {
            // Если есть сохраненный прогресс для этой профессии
            if (confirm(`У вас есть незаконченный экзамен (вопрос ${parsed.current + 1}). Продолжить?`)) {
                window.ExamState = parsed;
                window.ExamState.questions = window.ExamsData[role].questions;
                showQuestion();
                return;
            } else {
                localStorage.removeItem('drillsim_exam_progress');
            }
        }
    }
    
    // Новый экзамен
    window.ExamState = { role: role, questions: window.ExamsData[role].questions, current: 0, score: 0 };
    showQuestion();
};

function showQuestion() {
    const state = window.ExamState;
    if (state.current >= state.questions.length) {
        finishExam();
        return;
    }
    
    const q = state.questions[state.current];
    document.getElementById('examCurrentNum').textContent = state.current + 1;
    document.getElementById('examTotalNum').textContent = state.questions.length;
    document.getElementById('examQuestionText').textContent = q.q;
    
    const list = document.getElementById('examOptionsList');
    list.innerHTML = '';
    
    q.a.forEach((ans, idx) => {
        const btn = document.createElement('button');
        btn.className = 'w-full text-left p-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white transition';
        btn.textContent = ans;
        btn.onclick = () => selectAnswer(idx, q.correct);
        list.appendChild(btn);
    });
    
    document.getElementById('examQuestionModal').classList.replace('hidden', 'flex');
}

function selectAnswer(selected, correct) {
    const state = window.ExamState;
    if (selected === correct) state.score++;
    state.current++;
    
    // Сохраняем прогресс
    localStorage.setItem('drillsim_exam_progress', JSON.stringify(state));
    
    // Простая анимация паузы перед следующим вопросом
    setTimeout(showQuestion, 300);
}

function finishExam() {
    const state = window.ExamState;
    document.getElementById('examQuestionModal').classList.replace('flex', 'hidden');
    
    const total = state.questions.length;
    const percent = Math.round((state.score / total) * 100);
    
    // Очищаем прогресс
    localStorage.removeItem('drillsim_exam_progress');
    
    if (percent >= 80) {
        // Успех
        localStorage.setItem('drillsim_exam_passed', 'true');
        // TASK-59/TASK-60: раздельный флаг сдачи по каждой роли
        localStorage.setItem('drillsim_passed_' + state.role, 'true');
        localStorage.setItem('drillsim_passed_role', window.ExamsData[state.role].title);

        // TASK-60: дублируем имя в drillsim_user_name для сертификата (из user_info / local_profiles)
        try {
            if (!localStorage.getItem('drillsim_user_name')) {
                let fio = '';
                try {
                    const info = JSON.parse(localStorage.getItem('drillsim_user_info') || '{}');
                    if (info.fio) fio = info.fio;
                } catch (e) {}
                if (!fio) {
                    try {
                        const arr = JSON.parse(localStorage.getItem('drillsim_local_profiles_v1') || '[]');
                        if (Array.isArray(arr) && arr[0] && arr[0].fio) fio = arr[0].fio;
                    } catch (e) {}
                }
                if (fio) localStorage.setItem('drillsim_user_name', fio);
            }
        } catch (e) {}

        document.getElementById('examSuccessRole').textContent = window.ExamsData[state.role].title;
        document.getElementById('examSuccessScore').textContent = `${state.score} из ${total} (${percent}%)`;
        document.getElementById('examSuccessModal').classList.replace('hidden', 'flex');

        // TASK-59: Отправляем результат на сервер
        try {
            const email = localStorage.getItem('drillsim_user_contact') || localStorage.getItem('drillsim_user_email') || '';
            if (email && email.includes('@')) {
                // TASK-61: определяем fio из localStorage
                let fio = localStorage.getItem('drillsim_user_name') || '';
                if (!fio) {
                    try {
                        const info = JSON.parse(localStorage.getItem('drillsim_user_info') || '{}');
                        if (info.fio) fio = info.fio;
                    } catch (e) {}
                }
                if (!fio) {
                    try {
                        const arr = JSON.parse(localStorage.getItem('drillsim_local_profiles_v1') || '[]');
                        if (arr[0] && arr[0].fio) fio = arr[0].fio;
                    } catch (e) {}
                }
                fetch('/api/exam.php', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({
                        action: 'save',
                        email: email,
                        role: state.role,
                        fio: fio,
                        score: state.score,
                        total: state.questions.length,
                        passed: true
                    })
                }).catch(() => {});
            }
        } catch (e) {}
    } else {
        // Провал
        document.getElementById('examFailScore').textContent = `${state.score} из ${total} (${percent}%)`;
        document.getElementById('examFailModal').classList.replace('hidden', 'flex');
    }
}

// Обработчик кнопки закрытия (Пауза)
document.addEventListener('DOMContentLoaded', () => {
    const btnClose = document.getElementById('btnCloseExam');
    if (btnClose) {
        btnClose.addEventListener('click', () => {
            document.getElementById('examQuestionModal').classList.replace('flex', 'hidden');
            localStorage.setItem('drillsim_exam_progress', JSON.stringify(window.ExamState));
            alert('Прогресс сохранен. Вы можете продолжить позже.');
        });
    }
});
