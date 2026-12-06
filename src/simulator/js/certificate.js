// =========================================================================
// certificate.js — реконструирован из index.html (строки 8667–8964)
// Генерация и печать PNG-сертификата об аттестации (escHtml, downloadCertificateAsPng).
// =========================================================================
        function escHtml(str) {
            return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
        }

        function downloadCertificateAsPng() {
            const canvas = document.createElement('canvas');
            canvas.width = 1600;
            canvas.height = 1100;
            const ctx = canvas.getContext('2d');

            // Темно-синий фон
            const grad = ctx.createLinearGradient(0, 0, 1600, 1100);
            grad.addColorStop(0, '#090d16');
            grad.addColorStop(0.5, '#0f172a');
            grad.addColorStop(1, '#090d16');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 1600, 1100);

            // Двойная золотая рамка
            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = 8;
            ctx.strokeRect(40, 40, 1520, 1020);
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
            ctx.lineWidth = 3;
            ctx.strokeRect(58, 58, 1484, 984);

            const serial = document.getElementById('certSerialBadge')?.textContent || '№ DS-2026-8809';
            const titleMain = document.getElementById('certTitleMain')?.textContent || 'УЧЕБНЫЙ СЕРТИФИКАТ О ПРОХОЖДЕНИИ КУРСА';
            const roleBadge = document.getElementById('certRoleBadge')?.textContent || 'Специалист СВП TDS-11SA';
            const introLine = document.getElementById('certIntroLine')?.textContent || 'Настоящим подтверждается, что специалист';
            const fio = document.getElementById('certDisplayName')?.textContent || siteState.userInfo.fio || 'Специалист СВП';
            const comp = document.getElementById('certCompanyLine')?.textContent || `Организация: ${siteState.userInfo.company || '—'}`;
            const desc = document.getElementById('certProgramDesc')?.textContent || '';
            const scoreLine = document.getElementById('certExamScoreLine')?.textContent || '';
            const issueDate = document.getElementById('certIssueDate')?.textContent || new Date().toLocaleDateString('ru-RU');
            const lockNote = document.getElementById('certLockNote')?.textContent || 'Учебный сертификат (не является документом о квалификации)';

            ctx.textAlign = 'center';
            ctx.fillStyle = '#fbbf24';
            ctx.font = 'bold 22px Inter, Arial, sans-serif';
            ctx.fillText(`DRILLSIM PRO ENGINEERING ACADEMY  •  NOV VARCO TDS-11SA  •  ${serial}`, 800, 125);

            ctx.fillStyle = '#ffffff';
            ctx.font = '900 44px Inter, Arial, sans-serif';
            ctx.fillText(titleMain, 800, 200);

            // Плашка специальности
            ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 2;
            ctx.fillRect(350, 235, 900, 56);
            ctx.strokeRect(350, 235, 900, 56);
            ctx.fillStyle = '#fde68a';
            ctx.font = 'bold 26px Inter, Arial, sans-serif';
            ctx.fillText(roleBadge, 800, 272);

            ctx.fillStyle = '#cbd5e1';
            ctx.font = '26px Inter, Arial, sans-serif';
            ctx.fillText(introLine, 800, 355);

            // ФИО
            ctx.fillStyle = '#ffffff';
            ctx.font = '900 54px Inter, Arial, sans-serif';
            ctx.fillText(fio, 800, 435);
            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(320, 455);
            ctx.lineTo(1280, 455);
            ctx.stroke();

            ctx.fillStyle = '#94a3b8';
            ctx.font = 'bold 24px Inter, Arial, sans-serif';
            ctx.fillText(comp, 800, 505);

            // Перенос строк описания программы
            ctx.fillStyle = '#f1f5f9';
            ctx.font = '25px Inter, Arial, sans-serif';
            const words = desc.split(' ');
            let line = '';
            let y = 580;
            for (let i = 0; i < words.length; i++) {
                const testLine = line + words[i] + ' ';
                if (ctx.measureText(testLine).width > 1260 && i > 0) {
                    ctx.fillText(line.trim(), 800, y);
                    line = words[i] + ' ';
                    y += 40;
                } else {
                    line = testLine;
                }
            }
            if (line.trim()) {
                ctx.fillText(line.trim(), 800, y);
                y += 55;
            }

            // Строка результата экзамена
            ctx.fillStyle = '#34d399';
            ctx.font = 'bold 28px Inter, Arial, sans-serif';
            ctx.fillText(scoreLine, 800, Math.max(780, y + 20));

            // Подвал сертификата
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(100, 910);
            ctx.lineTo(1500, 910);
            ctx.stroke();

            ctx.textAlign = 'left';
            ctx.fillStyle = '#e2e8f0';
            ctx.font = 'bold 22px Inter, Arial, sans-serif';
            ctx.fillText(`Дата: ${issueDate}`, 100, 965);

            ctx.textAlign = 'center';
            ctx.fillStyle = '#fbbf24';
            ctx.font = 'bold 20px Inter, Arial, sans-serif';
            ctx.fillText(lockNote, 800, 965);

            ctx.textAlign = 'right';
            ctx.fillStyle = '#38bdf8';
            ctx.font = 'bold 22px Inter, Arial, sans-serif';
            ctx.fillText('drillsim.ru', 1500, 965);

            const safeName = (fio || 'Specialist').replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '').slice(0, 36) || 'Specialist';
            const fileName = `Certificate_TDS11SA_${safeName}.png`;
            const cap = window.Capacitor;
            if (cap && cap.isNativePlatform && cap.isNativePlatform() && cap.Plugins && cap.Plugins.Filesystem && cap.Plugins.Share) {
                const base64Data = canvas.toDataURL('image/png').split(',')[1];
                cap.Plugins.Filesystem.writeFile({
                    path: fileName,
                    data: base64Data,
                    directory: 'CACHE'
                }).then((res) => cap.Plugins.Share.share({
                    title: 'Сертификат DrillSim PRO',
                    text: 'Сертификат прохождения курса TDS-11SA',
                    url: res.uri,
                    dialogTitle: 'Сохранить или отправить сертификат'
                })).catch((err) => {
                    console.warn('Capacitor share fallback:', err);
                });
                return;
            }
            canvas.toBlob((blob) => {
                if (!blob) return;
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = fileName;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }, 'image/png');
        }

        document.getElementById('btnDownloadCertPng')?.addEventListener('click', () => {
            // Progressive profiling: сертификат — только с профилем (ФИО в документе)
            if (typeof window.drillSimRequireRegistration === 'function' && window.drillSimRequireRegistration('cert')) return;
            downloadCertificateAsPng();
            if (typeof audio !== 'undefined' && audio.playClick) audio.playClick(840, 0.08);
        });

        document.getElementById('btnPrintCert')?.addEventListener('click', () => {
            if (typeof window.drillSimRequireRegistration === 'function' && window.drillSimRequireRegistration('cert')) return;
            if (typeof audio !== 'undefined' && audio.playClick) audio.playClick(800, 0.08);
            const certHtml = document.getElementById('certificateCard')?.outerHTML || '';
            const printWin = window.open('', '_blank', 'width=1050,height=780');
            if (printWin && printWin.document) {
                printWin.document.write(`<!DOCTYPE html><html lang="ru"><head><meta charset="UTF-8"><title>Сертификат DrillSim PRO</title>
                <style>
                    @page { size: A4 landscape; margin: 12mm; }
                    body { font-family: Arial, sans-serif; background: #0f172a; color: #ffffff; margin: 0; padding: 24px; display: flex; align-items: center; justify-content: center; min-height: 90vh; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                    #certificateCard { border: 6px double #f59e0b; border-radius: 20px; padding: 36px 44px; background: #090d16; text-align: center; max-width: 960px; width: 100%; box-sizing: border-box; }
                    #certSerialBadge { color: #fbbf24; font-family: monospace; font-weight: bold; }
                    #certTitleMain { font-size: 26px; font-weight: 900; margin: 12px 0; color: #ffffff; }
                    #certRoleBadge { display: inline-block; background: rgba(245,158,11,0.2); color: #fde68a; border: 1px solid #f59e0b; padding: 6px 18px; border-radius: 999px; font-weight: bold; margin: 8px 0; }
                    #certDisplayName { font-size: 34px; font-weight: 900; color: #ffffff; text-decoration: underline; text-decoration-color: #f59e0b; margin: 14px 0; }
                    #certCompanyLine { font-size: 15px; color: #cbd5e1; margin-bottom: 12px; font-weight: bold; }
                    #certProgramDesc { font-size: 16px; line-height: 1.55; color: #f1f5f9; max-width: 780px; margin: 14px auto; }
                    #certExamScoreLine { font-size: 16px; font-weight: bold; color: #34d399; margin: 14px 0; }
                    .pt-4 { border-top: 1px solid #334155; padding-top: 16px; margin-top: 20px; display: flex; justify-content: space-between; font-size: 13px; color: #cbd5e1; }
                </style></head><body>${certHtml}
</body></html>`);
                printWin.document.close();
            } else {
                try { window.print(); } catch (e) {}
            }
        });

        // Кнопки панели владельца сайта для мгновенной проверки таймера 1 часа и режима PRO
        (null)?.addEventListener('click', () => {
            siteState.isPro = false;
            siteState.planType = 'free';
            siteState.freeSecondsLeft = 15;
            safeStorageSet('drillsim_pro_active', '0');
            safeStorageSet('drillsim_plan_type', 'free');
            safeStorageSet('drillsim_free_sec', '15');
            updateSiteAccessUI();
            switchSiteTab('sim');
        });
        (null)?.addEventListener('click', () => {
            siteState.isPro = false;
            siteState.planType = 'free';
            siteState.freeSecondsLeft = 0;
            safeStorageSet('drillsim_pro_active', '0');
            safeStorageSet('drillsim_plan_type', 'free');
            safeStorageSet('drillsim_free_sec', '0');
            updateSiteAccessUI();
            switchSiteTab('sim');
        });
        (null)?.addEventListener('click', () => {
            siteState.freeSecondsLeft = 3600;
            safeStorageSet('drillsim_free_sec', '3600');
            updateSiteAccessUI();
        });
        (null)?.addEventListener('click', () => {
            siteState.isPro = !siteState.isPro;
            siteState.planType = siteState.isPro ? 'pro' : 'free';
            safeStorageSet('drillsim_pro_active', siteState.isPro ? '1' : '0');
            safeStorageSet('drillsim_plan_type', siteState.planType);
            updateSiteAccessUI();
        });

        // Активация демо-промокода для друзей или корпоративного инвайт-кода бригады
        (null)?.addEventListener('click', () => {
            const raw = (null)?.value.trim().toUpperCase();
            const msgEl = (null);
            msgEl.classList.remove('hidden');

            if (false) { // Клиентская активация по зашитым ключам отключена до подключения сервера
                siteState.isPro = true;
                siteState.planType = raw.startsWith('CORP-TDS11-') ? 'b2b' : 'pro';
                safeStorageSet('drillsim_pro_active', '1');
            siteState.instructorUnlocked = true;
            safeStorageSet('drillsim_inst_unlocked', '1');
                safeStorageSet('drillsim_plan_type', siteState.planType);
                updateSiteAccessUI();
                audio.playClick(820, 0.1);
                msgEl.className = 'text-[11px] font-bold text-emerald-400';
                msgEl.textContent = `✅ Код ${raw} активирован! Открыт полный доступ (${siteState.planType.toUpperCase()}).`;
            } else {
                audio.playErrorBuzzer();
                msgEl.className = 'text-[11px] font-bold text-rose-400';
                msgEl.textContent = '⛔ Неверный или неактивный код доступа.';
            }
        });

        // Self-test hook removed (v44)

        // Обработчики окна отправки баг-репорта от друзей и коллег (с копированием через execCommand для совместимости с iframe)
        document.getElementById('floatingBugBtn').addEventListener('click', () => {
            document.getElementById('bugCopyFeedback').classList.add('hidden');
            const m = document.getElementById('modalFeedbackBug');
            m.classList.remove('hidden');
            m.classList.add('flex');
        });
        document.getElementById('btnCloseBugModal').addEventListener('click', () => {
            const m = document.getElementById('modalFeedbackBug');
            m.classList.add('hidden');
            m.classList.remove('flex');
        });
        document.getElementById('btnCopyBugReport').addEventListener('click', () => {
            const section = document.getElementById('bugSectionSelect').value;
            const rating = document.getElementById('bugRatingSelect').value;
            const comment = document.getElementById('bugCommentInput').value.trim() || '(Без текстового описания)';
            const reportText = [
                '=== ОТЧЕТ ТЕСТИРОВАНИЯ DRILLSIM PRO (TDS-11SA) ===',
                `Специалист: ${siteState.userInfo.fio} (${siteState.userInfo.role})`,
                `Оценка: ${rating}`,
                `Раздел: ${section}`,
                `Комментарий: ${comment}`,
                `--- Технический снимок ---`,
                `Экран: ${window.innerWidth}x${window.innerHeight}px | Вкладка: ${siteState.activeTab} | Тариф: ${siteState.planType}`,
                `Курс: ${state.activeCourse} (шаг ${state.courseStepIndex + 1}) | Режим: ${state.mode} / ${state.direction}`,
                `RPM: ${Math.round(state.actualRpm)} (уст. ${state.rpmSetpoint}) | Момент: ${state.actualTorque.toFixed(1)} kft-lb`,
                `Тормоз: Auto=${state.brakeAuto}, On=${state.brakeEngaged} | КШЦ верх=${state.upperIbopClosed ? 'ЗАКР' : 'ОТКР'} | TW=${state.twClampHeld}`
            ].join('\n');

            const tempArea = document.createElement('textarea');
            tempArea.value = reportText;
            document.body.appendChild(tempArea);
            tempArea.select();
            document.execCommand('copy');
            document.body.removeChild(tempArea);

            const fb = document.getElementById('bugCopyFeedback');
            fb.textContent = '✅ Отчет с телеметрией скопирован в буфер обмена! Вставьте его в чат автору (Ctrl+V).';
            fb.classList.remove('hidden');
            audio.playClick(800, 0.08);
        });

        // --- ХОЛСТЫ ПРИБОРОВ И БУРОВОЙ ВЫШКИ ---
        const gaugeTrqCanvas = document.getElementById('gaugeTorque');
        const ctxTrq = gaugeTrqCanvas.getContext('2d');
        const gaugeRpmCanvas = document.getElementById('gaugeRpm');
        const ctxRpm = gaugeRpmCanvas.getContext('2d');
        const rigCanvas = document.getElementById('rigCanvas');
        const rCtx = rigCanvas.getContext('2d');
