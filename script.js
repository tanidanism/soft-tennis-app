document.addEventListener('DOMContentLoaded', () => {

    const dom = {
        // 試合設定
        gameMode: document.getElementById('gameMode'),
        gameCount: document.getElementById('gameCount'),
        startWithFinalGame: document.getElementById('startWithFinalGame'),
        matchDate: document.getElementById('matchDate'),
        tournamentName: document.getElementById('tournamentName'),
        matchRound: document.getElementById('matchRound'),
        selectServerA: document.getElementById('selectServerA'),
        selectServerB: document.getElementById('selectServerB'),

        // 試合情報表示
        displayDate: document.getElementById('displayDate'),
        displayTournament: document.getElementById('displayTournament'),
        displayRound: document.getElementById('displayRound'),

        // スコアボード & プレイヤー
        pairANameInput: document.getElementById('pairA_name'),
        pairBNameInput: document.getElementById('pairB_name'),
        playerInputs: {
            A1: document.getElementById('playerA1_name'), A2: document.getElementById('playerA2_name'),
            B1: document.getElementById('playerB1_name'), B2: document.getElementById('playerB2_name'),
        },
        handSelects: {
            A1: document.getElementById('playerA1_hand'), A2: document.getElementById('playerA2_hand'),
            B1: document.getElementById('playerB1_hand'), B2: document.getElementById('playerB2_hand'),
        },
        roleIndicators: {
            A1: document.getElementById('role_A1'), A2: document.getElementById('role_A2'),
            B1: document.getElementById('role_B1'), B2: document.getElementById('role_B2'),
        },
        playerA2Wrapper: document.getElementById('playerA2_wrapper'),
        playerB2Wrapper: document.getElementById('playerB2_wrapper'),
        pairAGames: document.getElementById('pairA_games'),
        pairBGames: document.getElementById('pairB_games'),
        pairAPoints: document.getElementById('pairA_points'),
        pairBPoints: document.getElementById('pairB_points'),
        swapButton: document.getElementById('swapButton'),

        // ゲームごとスコア
        gameScoresDisplay: document.getElementById('gameScoresDisplay'),

        // ポイント操作
        pointStatus: document.getElementById('pointStatus'),
        courtChangeMessage: document.getElementById('courtChangeMessage'),
        serveControls: document.getElementById('serveControls'),
        firstServeInBtn: document.getElementById('firstServeInBtn'),
        faultBtn: document.getElementById('faultBtn'),
        letBtn: document.getElementById('letBtn'),
        
        // 全体操作 & 結果表示
        winnerDisplay: document.getElementById('winner-display'),
        resetButton: document.getElementById('resetButton'),
        undoButton: document.getElementById('undoButton'),
        saveImageButton: document.getElementById('saveImageButton'),
        captureArea: document.getElementById('captureArea'),

        // モーダル関連
        pointResultModal: document.getElementById('pointResultModal'),
        modalTitle: document.getElementById('modalTitle'),
        modalContentWrapper: document.getElementById('modalContentWrapper'),
        modalCancelBtn: document.getElementById('modalCancelBtn'),
        analysisModal: document.getElementById('analysisModal'),
        analysisModalContent: document.querySelector('#analysisModal .modal-content'),
        analysisMatchInfo: document.getElementById('analysisMatchInfo'),
        saveAnalysisImageButton: document.getElementById('saveAnalysisImageButton'),
        showAnalysisBtn: document.getElementById('showAnalysisBtn'),
        closeAnalysisModal: document.getElementById('closeAnalysisModal'),
        tabButtons: document.querySelectorAll('.tab-btn'),
        individualGrid: document.getElementById('individualGrid'),
        scoreTimelineContainer: document.getElementById('scoreTimelineContainer'),
        saveTimelineImageButton: document.getElementById('saveTimelineImageButton'),
        historyModal: document.getElementById('historyModal'),
        showHistoryBtn: document.getElementById('showHistoryBtn'),
        closeHistoryModal: document.getElementById('closeHistoryModal'),
        historyList: document.getElementById('historyList'),
        selectAllHistory: document.getElementById('selectAllHistory'),
        exportSelectedHistoryBtn: document.getElementById('exportSelectedHistoryBtn'),
        deleteSelectedHistoryBtn: document.getElementById('deleteSelectedHistoryBtn'),
        clearHistoryBtn: document.getElementById('clearHistoryBtn'),
        exportHistoryBtn: document.getElementById('exportHistoryBtn'),
        importHistoryBtn: document.getElementById('importHistoryBtn'),
        importFile: document.getElementById('importFile'),
        gameSelector: document.getElementById('gameSelector'),
        helpModal: document.getElementById('helpModal'),
        showHelpBtn: document.getElementById('showHelpBtn'),
        closeHelpModal: document.getElementById('closeHelpModal'),
    };

    let stateHistory = [];
    let state = {};

    // ... (ここから下の関数はすべて前回の完全版と同じです。)

    function saveState() {
        stateHistory.push(JSON.parse(JSON.stringify(state)));
    }

    function undoState() {
        if (stateHistory.length > 1) {
            stateHistory.pop();
            state = JSON.parse(JSON.stringify(stateHistory[stateHistory.length - 1]));
            updateAllInputs();
            updateDisplay();
            updateMatchInfoDisplay();
        } else {
            alert("これ以上戻れません。");
        }
    }

    function initializeGame() {
        stateHistory = [];
        const gameMode = dom.gameMode.value;
        const startServerIndex = dom.selectServerB.classList.contains('active') ? 2 : 0;
        state = {
            gameMode,
            winningGames: parseInt(dom.gameCount.value, 10),
            matchInfo: { date: dom.matchDate.value, tournament: dom.tournamentName.value, round: dom.matchRound.value, },
            teamNames: [dom.pairANameInput.value, dom.pairBNameInput.value],
            players: [ 
                { name: dom.playerInputs.A1.value, pair: 0, hand: dom.handSelects.A1.value }, 
                { name: gameMode === 'doubles' ? dom.playerInputs.A2.value : '', pair: 0, hand: dom.handSelects.A2.value }, 
                { name: dom.playerInputs.B1.value, pair: 1, hand: dom.handSelects.B1.value }, 
                { name: gameMode === 'doubles' ? dom.playerInputs.B2.value : '', pair: 1, hand: dom.handSelects.B2.value }, 
            ],
            score: { pairs: [{ games: 0, points: 0 }, { games: 0, points: 0 }] },
            serverOrder: (gameMode === 'doubles') ? (startServerIndex === 0 ? [0, 2, 1, 3] : [2, 0, 3, 1]) : (startServerIndex === 0 ? [0, 2] : [2, 0]),
            gameStartServerPlayerIndex: startServerIndex, 
            currentServerPlayerIndex: startServerIndex, 
            lastServers: { 0: null, 1: null },
            pointLog: [], gameHistory: [], totalPointsInGame: 0, serveState: 'First', gameOver: false,
            isFinalGame: dom.startWithFinalGame.checked, pointsToWinGame: 4,
            pairSides: { 0: 'far', 1: 'near' },
        };
        if (state.isFinalGame) {
            state.score.pairs[0].games = state.winningGames > 1 ? state.winningGames - 1 : 0;
            state.score.pairs[1].games = state.winningGames > 1 ? state.winningGames - 1 : 0;
            state.pointsToWinGame = 7;
        }
        dom.winnerDisplay.textContent = '';
        dom.showAnalysisBtn.style.display = 'none';
        document.querySelector('.tab-btn[data-tab="pair"]').classList.add('active');
        document.getElementById('tab-content-pair').classList.add('active');
        document.querySelectorAll('.tab-btn:not([data-tab="pair"]), .tab-content:not(#tab-content-pair)').forEach(el => el.classList.remove('active'));
        togglePlayerInputs();
        updateAllInputs();
        updateMatchInfoDisplay();
        setupNextPoint();
        saveState();
        updateGameScoresDisplay();
    }
    
    function decideCurrentServer() {
        if (state.isFinalGame) {
            const pointSum = state.score.pairs[0].points + state.score.pairs[1].points;
            const serverSequenceIndex = Math.floor(pointSum / 2) % state.serverOrder.length;
            state.currentServerPlayerIndex = state.serverOrder[serverSequenceIndex];
        } else if (state.gameMode === 'singles') {
            state.currentServerPlayerIndex = state.gameStartServerPlayerIndex;
        } else {
            const serverChangeCount = Math.floor(state.totalPointsInGame / 2);
            if (serverChangeCount % 2 === 0) {
                state.currentServerPlayerIndex = state.gameStartServerPlayerIndex;
            } else {
                const startServer = state.players[state.gameStartServerPlayerIndex];
                const partner = state.players.find(p => p.name && p.pair === startServer.pair && p !== startServer);
                state.currentServerPlayerIndex = state.players.indexOf(partner);
            }
        }
        const server = state.players[state.currentServerPlayerIndex];
        if (server) state.lastServers[server.pair] = state.currentServerPlayerIndex;
    }

    function setupNextPoint() {
        state.serveState = 'First';
        dom.courtChangeMessage.textContent = '';
        decideCurrentServer();
        if (state.isFinalGame) {
            const pointSum = state.score.pairs[0].points + state.score.pairs[1].points;
            if (pointSum > 0 && (pointSum - 2) % 4 === 0) {
                 dom.courtChangeMessage.textContent = 'チェンジコート！';
            }
        }
        updateDisplay();
    }

    function awardPoint(winnerPairIndex, log) {
        const currentGameNumber = state.gameHistory.length + 1;
        state.pointLog.push({ type: 'point_end', ...log, gameNumber: currentGameNumber, winnerPair: winnerPairIndex, server: state.players[state.currentServerPlayerIndex].name });
        state.score.pairs[winnerPairIndex].points++;
        state.totalPointsInGame++;
        const loserScore = state.score.pairs[1 - winnerPairIndex].points;
        const isGameWon = (state.score.pairs[winnerPairIndex].points >= state.pointsToWinGame && state.score.pairs[winnerPairIndex].points >= loserScore + 2);
        if (isGameWon) winGame(winnerPairIndex);
        else setupNextPoint();
        saveState();
    }
    
    function winGame(winningPairIndex) {
        const currentGameNumber = state.gameHistory.length + 1;
        state.gameHistory.push({ gameNumber: currentGameNumber, score: [state.score.pairs[0].points, state.score.pairs[1].points], winnerPair: winningPairIndex });
        state.score.pairs[winningPairIndex].games++;

        const totalGamesPlayed = state.score.pairs[0].games + state.score.pairs[1].games;
        if (totalGamesPlayed % 2 !== 0 && !state.isFinalGame) {
            [state.pairSides[0], state.pairSides[1]] = [state.pairSides[1], state.pairSides[0]];
        }
        
        if (state.score.pairs[winningPairIndex].games >= state.winningGames || (state.isFinalGame && state.score.pairs[0].games !== state.score.pairs[1].games)) {
            endMatch();
            return;
        }
        state.score.pairs[0].points = 0; state.score.pairs[1].points = 0;
        state.totalPointsInGame = 0;
        
        const currentServingPair = state.players.find(p => p.name === state.pointLog[state.pointLog.length-1].server).pair;
        const nextServingPairIndex = 1 - currentServingPair;
        
        const firstPlayerOfNextPair = state.players.find(p => p.pair === nextServingPairIndex && p.name);
        state.gameStartServerPlayerIndex = state.players.indexOf(firstPlayerOfNextPair);

        if (!state.isFinalGame && state.score.pairs[0].games === state.winningGames - 1 && state.score.pairs[1].games === state.winningGames - 1) {
            state.isFinalGame = true;
            state.pointsToWinGame = 7;
        }
        setupNextPoint();
    }

    function endMatch() {
        state.gameOver = true;
        saveMatchHistory();
        updateDisplay();
    }

    function updateWinningGames() {
        if (!state || Object.keys(state).length === 0) return;
        const newWinningGames = parseInt(dom.gameCount.value, 10);
        state.winningGames = newWinningGames;
        const pairAGames = state.score.pairs[0].games;
        const pairBGames = state.score.pairs[1].games;
        const isMatchOverNow = (pairAGames >= newWinningGames || pairBGames >= newWinningGames);
        if (isMatchOverNow) {
            if (!state.gameOver) endMatch();
            else updateDisplay();
        } else {
            if (state.gameOver) {
                state.gameOver = false;
                dom.winnerDisplay.textContent = '';
                dom.showAnalysisBtn.style.display = 'none';
                setupNextPoint();
            } else {
                updateDisplay();
            }
        }
        saveState();
    }

    function updateDisplay() {
        const p1g = state.score.pairs[0].games;
        const p2g = state.score.pairs[1].games;
        const p1p = state.score.pairs[0].points;
        const p2p = state.score.pairs[1].points;
        dom.pairAGames.textContent = p1g;
        dom.pairBGames.textContent = p2g;
        const deucePoint = state.pointsToWinGame - 1;
        if (!state.isFinalGame && p1p >= deucePoint && p1p === p2p) {
            dom.pairAPoints.textContent = 'DEUCE'; dom.pairBPoints.textContent = 'DEUCE';
        } else if (!state.isFinalGame && p1p >= deucePoint && p2p >= deucePoint) {
            if (p1p > p2p) { dom.pairAPoints.textContent = 'ADV'; dom.pairBPoints.textContent = ''; }
            else { dom.pairAPoints.textContent = ''; dom.pairBPoints.textContent = 'ADV'; }
        } else {
            dom.pairAPoints.textContent = p1p; dom.pairBPoints.textContent = p2p;
        }
        Object.values(dom.roleIndicators).forEach(el => { el.className = 'role-indicator'; el.textContent = ''; });
        
        if (state.gameOver) {
            const winnerPairIndex = p1g > p2g ? 0 : 1;
            const winnerTeamName = state.teamNames[winnerPairIndex];
            dom.winnerDisplay.textContent = `勝者: ${winnerTeamName}`;
            dom.pointStatus.textContent = "試合終了";
            dom.serveControls.style.display = 'none';
            dom.showAnalysisBtn.style.display = 'inline-block';
        } else {
            dom.showAnalysisBtn.style.display = state.pointLog.length > 0 ? 'inline-block' : 'none';
            const serverPlayer = state.players[state.currentServerPlayerIndex];
            const serverKeyMap = ['A1', 'A2', 'B1', 'B2'];
            const serverKey = serverKeyMap[state.currentServerPlayerIndex];
            if (dom.roleIndicators[serverKey]) {
                dom.roleIndicators[serverKey].classList.add('server');
                dom.roleIndicators[serverKey].textContent = 'S';
            }
            const receivingPairIndex = 1 - serverPlayer.pair;
            state.players.filter(p => p.pair === receivingPairIndex && p.name).forEach(receiver => {
                const receiverKey = serverKeyMap[state.players.indexOf(receiver)];
                dom.roleIndicators[receiverKey].classList.add('receiver');
                dom.roleIndicators[receiverKey].textContent = 'R';
            });
            dom.pointStatus.textContent = `${serverPlayer.name} の ${state.serveState === 'First' ? 'ファースト' : 'セカンド'}サービス`;
            dom.serveControls.style.display = 'flex';
        }
        updateGameScoresDisplay();
    }

    function swapPairs() {
        if (!confirm('ペアAとペアBの名前と選手名を入れ替えますか？\nスコアやサーバー、履歴はそのままです。')) {
            return;
        }
        [state.teamNames[0], state.teamNames[1]] = [state.teamNames[1], state.teamNames[0]];
        [state.players[0], state.players[2]] = [state.players[2], state.players[0]];
        [state.players[1], state.players[3]] = [state.players[3], state.players[1]];
        state.players.forEach((player, index) => {
            player.pair = (index < 2) ? 0 : 1;
        });
        updateAllInputs();
        saveState();
    }

    function updateAllInputs() {
        dom.pairANameInput.value = state.teamNames[0];
        dom.pairBNameInput.value = state.teamNames[1];
        dom.playerInputs.A1.value = state.players[0].name;
        dom.playerInputs.A2.value = state.players[1].name || '';
        dom.playerInputs.B1.value = state.players[2].name;
        dom.playerInputs.B2.value = state.players[3].name || '';
        dom.handSelects.A1.value = state.players[0].hand;
        dom.handSelects.A2.value = state.players[1].hand;
        dom.handSelects.B1.value = state.players[2].hand;
        dom.handSelects.B2.value = state.players[3].hand;
        dom.selectServerA.textContent = state.teamNames[0];
        dom.selectServerB.textContent = state.teamNames[1];
    }
    
    function showPointResultModal() {
        dom.pointResultModal.style.display = 'block';
        dom.modalTitle.textContent = "ポイントに関与した選手は？";
        const wrapper = dom.modalContentWrapper;
        wrapper.innerHTML = '';
        const playerGrid = document.createElement('div');
        playerGrid.className = 'player-select-grid';
        state.players.filter(p => p.name).forEach(player => {
            const btn = document.createElement('button');
            btn.className = `player-btn pair-${player.pair === 0 ? 'A' : 'B'}`;
            btn.textContent = player.name;
            btn.onclick = () => showSideSelection(player);
            playerGrid.appendChild(btn);
        });
        wrapper.appendChild(playerGrid);
    }

    function showSideSelection(player) {
        dom.modalTitle.textContent = "プレーの種類を選択";
        const wrapper = dom.modalContentWrapper;
        wrapper.innerHTML = '';
        const grid = document.createElement('div');
        grid.className = 'action-select-grid';
        grid.innerHTML += `<button class="action-btn" style="background-color:var(--primary-color)" data-side="fore">フォアハンド</button>`;
        grid.innerHTML += `<button class="action-btn" style="background-color:var(--primary-color)" data-side="back">バックハンド</button>`;
        grid.innerHTML += `<button class="action-btn" style="background-color:var(--primary-color)" data-side="smash">スマッシュ</button>`;
        const server = state.players[state.currentServerPlayerIndex];
        const isReceiver = player.pair !== server.pair;
        if (player.name === server.name) {
             grid.innerHTML += `<button class="action-btn win" data-side="service" data-reason="ace">サービスエース</button>`;
        }
        if (isReceiver) {
            grid.innerHTML += `<button class="action-btn lose" data-side="receive" data-reason="receive_error">サーブレシーブエラー</button>`;
        }
        wrapper.appendChild(grid);
        wrapper.querySelectorAll('.action-btn').forEach(btn => {
            btn.onclick = () => {
                const side = btn.dataset.side;
                const reason = btn.dataset.reason;
                if (reason) {
                    const isWinner = reason.includes('win') || reason === 'ace';
                    const winnerPair = isWinner ? player.pair : 1 - player.pair;
                    const log = { actor: player.name, side, reason, course: null };
                    awardPoint(winnerPair, log);
                    dom.pointResultModal.style.display = 'none';
                } else {
                    showActionSelection(player, side);
                }
            };
        });
    }

    function showActionSelection(player, side) {
        const sideText = { fore: 'フォアハンド', back: 'バックハンド', smash: 'スマッシュ' }[side];
        dom.modalTitle.textContent = `${sideText}の結果は？`;
        const wrapper = dom.modalContentWrapper;
        wrapper.innerHTML = '';
        wrapper.innerHTML += `<h3>ポイント</h3><div class="action-select-grid">`;
        const winGrid = wrapper.querySelector('.action-select-grid:last-child');
        if (side === 'smash') {
            winGrid.innerHTML += `<button class="action-btn win" data-reason="smash_win">スマッシュ</button>`;
        } else {
            winGrid.innerHTML += `<button class="action-btn win" data-reason="stroke_win">ストローク</button><button class="action-btn win" data-reason="volley_win">ボレー</button><button class="action-btn win" data-reason="high_volley_win">ハイボレー</button><button class="action-btn win" data-reason="low_volley_win">ローボレー</button>`;
        }
        wrapper.innerHTML += `</div>`;
        wrapper.innerHTML += `<h3>ミス</h3><div class="action-select-grid">`;
        const loseGrid = wrapper.querySelector('.action-select-grid:last-child');
        if (side === 'smash') {
            loseGrid.innerHTML += `<button class="action-btn lose" data-reason="smash_error">スマッシュエラー</button>`;
        } else {
             loseGrid.innerHTML += `<button class="action-btn lose" data-reason="stroke_error">ストロークエラー</button><button class="action-btn lose" data-reason="volley_error">ボレーエラー</button><button class="action-btn lose" data-reason="net_error">ネット</button><button class="action-btn lose" data-reason="back_out_error">バックアウト</button><button class="action-btn lose" data-reason="side_out_left_error">サイドアウト(左)</button><button class="action-btn lose" data-reason="side_out_right_error">サイドアウト(右)</button>`;
        }
        wrapper.innerHTML += `</div>`;
        wrapper.querySelectorAll('.action-btn').forEach(btn => {
            btn.onclick = () => {
                const reason = btn.dataset.reason;
                const isWinner = btn.classList.contains('win');
                if (isWinner) {
                    showCourseSelection(player, side, reason);
                } else {
                    const winnerPair = 1 - player.pair;
                    const log = { actor: player.name, side, reason, course: null };
                    awardPoint(winnerPair, log);
                    dom.pointResultModal.style.display = 'none';
                }
            };
        });
    }

    function showCourseSelection(player, side, reason) {
        dom.modalTitle.textContent = "ウィナーコースを選択";
        const wrapper = dom.modalContentWrapper;
        const playerSide = state.pairSides[player.pair];
        let courses;
        if (playerSide === 'near') {
            courses = [ { label: '後衛<br>右', id: 6 }, { label: '後衛<br>中', id: 5 }, { label: '後衛<br>左', id: 4 }, { label: '前衛<br>右', id: 3 }, { label: '前衛<br>中', id: 2 }, { label: '前衛<br>左', id: 1 } ];
        } else {
            courses = [ { label: '前衛<br>左', id: 1 }, { label: '前衛<br>中', id: 2 }, { label: '前衛<br>右', id: 3 }, { label: '後衛<br>左', id: 4 }, { label: '後衛<br>中', id: 5 }, { label: '後衛<br>右', id: 6 } ];
        }
        const courseButtonsHTML = courses.map(course => `<div class="course-btn" data-course="${course.id}">${course.label}</div>`).join('');
        wrapper.innerHTML = `<div class="course-selection-grid">${courseButtonsHTML}</div>`;
        wrapper.querySelectorAll('.course-btn').forEach(btn => {
            btn.onclick = () => {
                const course = parseInt(btn.dataset.course, 10);
                const log = { actor: player.name, side, reason, course };
                awardPoint(player.pair, log);
                dom.pointResultModal.style.display = 'none';
            };
        });
    }
    
    function analyzeMatchData(gameNumber = 'all') {
        const stats = {};
        state.players.filter(p => p.name).forEach(p => {
            stats[p.name] = { 
                serves: { total: 0, firstIn: 0, aces: 0, doubleFaults: 0 }, 
                points: { winners: 0, opponentErrors: 0 }, 
                winners: { fore_stroke: 0, back_stroke: 0, fore_volley: 0, back_volley: 0, fore_high_volley: 0, back_high_volley: 0, fore_low_volley: 0, back_low_volley: 0, smash: 0, ace: 0 }, 
                errors: { fore_stroke: 0, back_stroke: 0, fore_volley: 0, back_volley: 0, fore_net: 0, back_net: 0, fore_back_out: 0, back_back_out: 0, fore_side_out_left: 0, back_side_out_left: 0, fore_side_out_right: 0, back_side_out_right: 0, smash: 0, receive: 0, double_fault: 0 },
                winners_by_course: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 }
            };
        });
        let targetLog = state.pointLog;
        if (gameNumber !== 'all') {
            targetLog = state.pointLog.filter(log => log.gameNumber === parseInt(gameNumber));
        }
        for (const log of targetLog) {
            if (log.type === 'serve') {
                if (!stats[log.player]) continue;
                if (log.serve === '1st') stats[log.player].serves.total++;
                if (log.result === 'in' && log.serve === '1st') stats[log.player].serves.firstIn++;
            } else if (log.type === 'point_end') {
                const actorStats = stats[log.actor];
                if (!actorStats) continue;
                const actorPlayer = state.players.find(p => p.name === log.actor);
                if (!actorPlayer) continue;
                const isWinnerAction = log.winnerPair === actorPlayer.pair;
                const opponentPairIndex = 1 - actorPlayer.pair;
                const opponent = state.players.find(p => p.pair === opponentPairIndex && p.name);
                if (isWinnerAction) {
                    actorStats.points.winners++;
                    if (log.course) {
                        actorStats.winners_by_course[log.course]++;
                    }
                    if (log.reason === 'ace') {
                        actorStats.winners.ace++;
                        actorStats.serves.aces++;
                    } else if(log.reason.includes('_win')) {
                        const key = log.reason.replace('_win', '');
                        if (log.side === 'fore' || log.side === 'back') actorStats.winners[`${log.side}_${key}`]++;
                        else actorStats.winners[key]++;
                    }
                } else {
                    if (opponent && stats[opponent.name]) stats[opponent.name].points.opponentErrors++;
                    if (log.reason === 'double_fault') {
                        actorStats.errors.double_fault++;
                        actorStats.serves.doubleFaults++;
                    } else if(log.reason.includes('_error')) {
                        const key = log.reason.replace('_error', '');
                        if (log.side === 'fore' || log.side === 'back') actorStats.errors[`${log.side}_${key}`]++;
                        else actorStats.errors[key]++;
                    }
                }
            }
        }
        return stats;
    }

    function setupGameSelector() {
        dom.gameSelector.innerHTML = '<option value="all">試合全体</option>';
        state.gameHistory.forEach(game => {
            const option = document.createElement('option');
            option.value = game.gameNumber;
            option.textContent = `ゲーム ${game.gameNumber} (${game.score.join(' - ')})`;
            dom.gameSelector.appendChild(option);
        });
        if (!state.gameOver) {
            const currentGameNumber = state.gameHistory.length + 1;
            const gameHasLog = state.pointLog.some(log => log.gameNumber === currentGameNumber);
            if (gameHasLog) {
                const option = document.createElement('option');
                option.value = currentGameNumber;
                option.textContent = `ゲーム ${currentGameNumber} (進行中: ${state.score.pairs[0].points} - ${state.score.pairs[1].points})`;
                dom.gameSelector.appendChild(option);
            }
        }
    }

    function displayAnalysis(stats) {
        const info = state.matchInfo;
        let infoHtml = '';
        if (info.date) {
            const dateObj = new Date(info.date + 'T00:00:00');
            if (!isNaN(dateObj.getTime())) {
                const options = { year: 'numeric', month: 'long', day: 'numeric' };
                infoHtml += `<span>${dateObj.toLocaleDateString('ja-JP', options)}</span>`;
            }
        }
        if (info.tournament) infoHtml += `<span>${info.tournament}</span>`;
        if (info.round) infoHtml += `<span>${info.round}</span>`;
        dom.analysisMatchInfo.innerHTML = infoHtml;

        const pairA_Players = state.players.filter(p => p.pair === 0 && p.name);
        populateAnalysisColumn('pair-A', aggregatePairStats(pairA_Players, stats), state.teamNames[0]);
        const pairB_Players = state.players.filter(p => p.pair === 1 && p.name);
        populateAnalysisColumn('pair-B', aggregatePairStats(pairB_Players, stats), state.teamNames[1]);
        
        dom.individualGrid.innerHTML = '';
        state.players.filter(p => p.name).forEach(player => {
            const playerStats = stats[player.name];
            if (!playerStats) return;
            const column = document.createElement('div');
            column.className = 'analysis-column';
            const displayName = `${player.name} (${state.teamNames[player.pair]})`;
            populateAnalysisColumn(column, playerStats, displayName);
            dom.individualGrid.appendChild(column);
        });
        dom.analysisModal.style.display = 'block';
    }

    function aggregatePairStats(players, allStats) {
        const aggregated = { 
            serves: { total: 0, firstIn: 0, aces: 0, doubleFaults: 0 }, 
            points: { winners: 0, opponentErrors: 0 }, 
            winners: { fore_stroke: 0, back_stroke: 0, fore_volley: 0, back_volley: 0, fore_high_volley: 0, back_high_volley: 0, fore_low_volley: 0, back_low_volley: 0, smash: 0, ace: 0 }, 
            errors: { fore_stroke: 0, back_stroke: 0, fore_volley: 0, back_volley: 0, fore_net: 0, back_net: 0, fore_back_out: 0, back_back_out: 0, fore_side_out_left: 0, back_side_out_left: 0, fore_side_out_right: 0, back_side_out_right: 0, smash: 0, receive: 0, double_fault: 0 },
            winners_by_course: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 }
        };
        players.forEach(player => {
            const pStats = allStats[player.name];
            if (!pStats) return;
            Object.keys(pStats).forEach(category => { Object.keys(pStats[category]).forEach(key => { aggregated[category][key] += pStats[category][key]; }); });
        });
        return aggregated;
    }

    function populateAnalysisColumn(target, stats, name) {
        let container = (typeof target === 'string') ? document.getElementById(`analysis-${target}`) : target;
        if (!container) return;
        const firstServePercentage = stats.serves.total > 0 ? ((stats.serves.firstIn / stats.serves.total) * 100).toFixed(1) : 0;
        const sideOutLeftErrors = stats.errors.fore_side_out_left + stats.errors.back_side_out_left;
        const sideOutRightErrors = stats.errors.fore_side_out_right + stats.errors.back_side_out_right;

        container.innerHTML = `<h3>${name || 'ペア'}</h3>
            <div class="stats-category"><h4>サーブ分析</h4><ul class="stats-list">
                <li><span>1stサーブ成功率</span><span class="stat-value">${firstServePercentage} %</span></li>
                <li><span>サービスエース</span><span class="stat-value">${stats.serves.aces}</span></li>
                <li><span>ダブルフォルト</span><span class="stat-value">${stats.serves.doubleFaults}</span></li>
            </ul></div>
            <div class="stats-category"><h4>ポイント内訳</h4><ul class="stats-list">
                <li><span>ウィナー</span><span class="stat-value">${stats.points.winners}</span></li>
                <li><span>相手のエラーによる得点</span><span class="stat-value">${stats.points.opponentErrors}</span></li>
            </ul></div>
            <div class="stats-category"><h4>コース別ウィナー</h4><ul class="stats-list">
                <li><span>前衛 (左/中/右)</span><span class="stat-value">${stats.winners_by_course[1]} / ${stats.winners_by_course[2]} / ${stats.winners_by_course[3]}</span></li>
                <li><span>後衛 (左/中/右)</span><span class="stat-value">${stats.winners_by_course[4]} / ${stats.winners_by_course[5]} / ${stats.winners_by_course[6]}</span></li>
            </ul></div>
            <div class="stats-category"><h4>ウィナー種類</h4><ul class="stats-list">
                <li><span>ストローク (F/B)</span><span class="stat-value">${stats.winners.fore_stroke} / ${stats.winners.back_stroke}</span></li>
                <li><span>ボレー (F/B)</span><span class="stat-value">${stats.winners.fore_volley} / ${stats.winners.back_volley}</span></li>
                <li><span>ハイボレー (F/B)</span><span class="stat-value">${stats.winners.fore_high_volley} / ${stats.winners.back_high_volley}</span></li>
                <li><span>ローボレー (F/B)</span><span class="stat-value">${stats.winners.fore_low_volley} / ${stats.winners.back_low_volley}</span></li>
                <li><span>スマッシュ</span><span class="stat-value">${stats.winners.smash}</span></li>
                <li><span>サービスエース</span><span class="stat-value">${stats.winners.ace}</span></li>
            </ul></div>
            <div class="stats-category"><h4>エラー内訳</h4><ul class="stats-list">
                <li><span>ストロークエラー (F/B)</span><span class="stat-value">${stats.errors.fore_stroke} / ${stats.errors.back_stroke}</span></li>
                <li><span>ボレーエラー (F/B)</span><span class="stat-value">${stats.errors.fore_volley} / ${stats.errors.back_volley}</span></li>
                <li><span>ネット (F/B)</span><span class="stat-value">${stats.errors.fore_net} / ${stats.errors.back_net}</span></li>
                <li><span>バックアウト (F/B)</span><span class="stat-value">${stats.errors.fore_back_out} / ${stats.errors.back_back_out}</span></li>
                <li><span>サイドアウト (左/右)</span><span class="stat-value">${sideOutLeftErrors} / ${sideOutRightErrors}</span></li>
                <li><span>スマッシュエラー</span><span class="stat-value">${stats.errors.smash}</span></li>
                <li><span>レシーブエラー</span><span class="stat-value">${stats.errors.receive}</span></li>
            </ul></div>`;
    }

    function translateReason(side, reason) {
        const sideText = { fore: 'フォア', back: 'バック', smash: 'スマッシュ', service: 'サービス', receive: 'レシーブ'}[side] || '';
        const reasonMap = { 'stroke_win': 'ストロークW', 'volley_win': 'ボレーW', 'high_volley_win': 'ハイボレーW', 'low_volley_win': 'ローボレーW', 'smash_win': 'スマッシュW', 'ace': 'エース', 'stroke_error': 'ストロークE', 'volley_error': 'ボレーE', 'net_error': 'ネット', 'back_out_error': 'バックアウト', 'side_out_left_error': 'サイドアウト(左)', 'side_out_right_error': 'サイドアウト(右)', 'smash_error': 'スマッシュE', 'receive_error': 'レシーブE', 'double_fault': 'ダブルフォルト' };
        const reasonText = reasonMap[reason] || reason;
        return `${sideText} ${reasonText}`;
    }

    function displayScoreTimeline() {
        dom.scoreTimelineContainer.innerHTML = '';
        if (state.pointLog.length === 0) {
            dom.scoreTimelineContainer.innerHTML = '<p style="text-align: center; color: var(--text-muted-color);">まだポイント履歴がありません。</p>';
            return;
        }
        const pointsByGame = state.pointLog.reduce((acc, log) => {
            if (log.type === 'point_end') {
                const gameNum = log.gameNumber;
                if (!acc[gameNum]) acc[gameNum] = [];
                acc[gameNum].push(log);
            }
            return acc;
        }, {});
        Object.keys(pointsByGame).sort((a, b) => a - b).forEach(gameNumber => {
            const gameSection = document.createElement('div');
            gameSection.className = 'timeline-game-section';
            const gameLogs = pointsByGame[gameNumber];
            const finalGameScore = gameLogs.reduce((score, log) => { score[log.winnerPair]++; return score; }, [0, 0]);
            const gameHeader = document.createElement('h4');
            gameHeader.className = 'timeline-game-header';
            const gameStatus = (state.gameHistory.some(g => g.gameNumber == gameNumber)) ? `最終スコア` : `進行中`;
            gameHeader.textContent = `ゲーム ${gameNumber} (${gameStatus}: ${finalGameScore.join(' - ')})`;
            gameSection.appendChild(gameHeader);
            const pointList = document.createElement('ul');
            pointList.className = 'timeline-point-list';
            let currentScore = [0, 0];
            gameLogs.forEach(log => {
                currentScore[log.winnerPair]++;
                const pointItem = document.createElement('li');
                const winnerClass = log.winnerPair === 0 ? 'pair-A-win' : 'pair-B-win';
                pointItem.className = `timeline-point-item ${winnerClass}`;
                const scoreDiv = document.createElement('div');
                scoreDiv.className = 'timeline-point-score';
                scoreDiv.textContent = `${currentScore[0]} - ${currentScore[1]}`;
                const detailsDiv = document.createElement('div');
                detailsDiv.className = 'timeline-point-details';
                const reasonText = translateReason(log.side, log.reason);
                const actorName = log.actor;
                let courseText = '';
                if (log.course) {
                    const courseMap = { 1: '前衛 左', 2: '前衛 中', 3: '前衛 右', 4: '後衛 左', 5: '後衛 中', 6: '後衛 右' };
                    courseText = ` <span style="font-weight:bold; color:var(--winner-color);">[${courseMap[log.course] || ''}]</span>`;
                }
                detailsDiv.innerHTML = `<span class="actor">${actorName}</span> の<span class="reason">${reasonText}${courseText}</span>`;
                const serverDiv = document.createElement('div');
                serverDiv.className = 'timeline-point-server';
                serverDiv.textContent = `(S: ${log.server})`;
                pointItem.appendChild(scoreDiv);
                pointItem.appendChild(detailsDiv);
                pointItem.appendChild(serverDiv);
                pointList.appendChild(pointItem);
            });
            gameSection.appendChild(pointList);
            dom.scoreTimelineContainer.appendChild(gameSection);
        });
    }

    function updateGameScoresDisplay() {
        dom.gameScoresDisplay.innerHTML = ''; 
        state.gameHistory.forEach(game => {
            const scoreItem = document.createElement('div');
            scoreItem.className = 'game-score-item';
            const scoreTextA = game.winnerPair === 0 ? `<span class="winner-score">${game.score[0]}</span>` : game.score[0];
            const scoreTextB = game.winnerPair === 1 ? `<span class="winner-score">${game.score[1]}</span>` : game.score[1];
            scoreItem.innerHTML = `<span class="game-label">G${game.gameNumber}</span><span class="score-text">${scoreTextA} - ${scoreTextB}</span>`;
            dom.gameScoresDisplay.appendChild(scoreItem);
        });
        if (!state.gameOver) {
            const currentPointsA = state.score.pairs[0].points;
            const currentPointsB = state.score.pairs[1].points;
            if (currentPointsA > 0 || currentPointsB > 0) {
                const scoreItem = document.createElement('div');
                scoreItem.className = 'game-score-item in-progress';
                const currentGameNumber = state.gameHistory.length + 1;
                scoreItem.innerHTML = `<span class="game-label">G${currentGameNumber} (進行中)</span><span class="score-text">${currentPointsA} - ${currentPointsB}</span>`;
                dom.gameScoresDisplay.appendChild(scoreItem);
            }
        }
    }

    function togglePlayerInputs() {
        const isDoubles = dom.gameMode.value === 'doubles';
        dom.playerA2Wrapper.style.display = isDoubles ? 'flex' : 'none';
        dom.playerB2Wrapper.style.display = isDoubles ? 'flex' : 'none';
        if (!isDoubles) {
            dom.playerInputs.A1.value = 'プレイヤーA';
            dom.playerInputs.B1.value = 'プレイヤーB';
        } else {
            if(dom.playerInputs.A1.value === 'プレイヤーA') dom.playerInputs.A1.value = 'A';
            if(dom.playerInputs.B1.value === 'プレイヤーB') dom.playerInputs.B1.value = 'C';
        }
    }

    function generateFilename(type) {
        const parts = [];
        const info = state.matchInfo;
        const sanitize = (str) => str.trim().replace(/\s+/g, '_').replace(/[\\/:*?"<>|]/g, '');
        if (info && info.tournament && info.tournament.trim()) parts.push(sanitize(info.tournament));
        if (info && info.date) parts.push(info.date.replace(/-/g, ''));
        if (info && info.round && info.round.trim()) parts.push(sanitize(info.round));
        if (parts.length === 0) {
            const today = new Date();
            const yyyy = today.getFullYear();
            const mm = String(today.getMonth() + 1).padStart(2, '0');
            const dd = String(today.getDate()).padStart(2, '0');
            parts.push(`tennis_${yyyy}${mm}${dd}`);
        }
        parts.push(type); 
        return `${parts.join('_')}.png`;
    }

    function saveAsImage() {
        if (typeof html2canvas === 'undefined') { alert('画像保存機能の読み込みに失敗しました。'); return; }
        const filename = generateFilename('score');
        const originalShadow = dom.captureArea.style.boxShadow;
        dom.captureArea.style.boxShadow = 'none';
        const options = { scale: 2, backgroundColor: '#eef2f7', useCORS: true };
        html2canvas(dom.captureArea, options)
            .then(canvas => {
                const link = document.createElement('a');
                link.href = canvas.toDataURL('image/png');
                link.download = filename;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }).catch(err => { console.error('スコアボードの画像保存に失敗しました:', err); alert('画像保存に失敗しました。'); })
            .finally(() => { dom.captureArea.style.boxShadow = originalShadow; });
    }

    function saveAnalysisAsImage() {
        if (typeof html2canvas === 'undefined') { alert('画像保存機能の読み込みに失敗しました。'); return; }
        const filename = generateFilename('analysis');
        const captureTarget = dom.analysisModalContent;
        const originalBoxShadow = captureTarget.style.boxShadow;
        const originalScrollTop = captureTarget.scrollTop;
        captureTarget.style.boxShadow = 'none';
        captureTarget.scrollTop = 0;
        const options = { scale: 2, backgroundColor: '#fefefe', useCORS: true, windowHeight: captureTarget.scrollHeight };
        html2canvas(captureTarget, options)
            .then(canvas => {
                const link = document.createElement('a');
                link.href = canvas.toDataURL('image/png');
                link.download = filename;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }).catch(err => { console.error('分析結果の画像保存に失敗しました:', err); alert('分析結果の画像保存に失敗しました。'); })
            .finally(() => { captureTarget.style.boxShadow = originalBoxShadow; captureTarget.scrollTop = originalScrollTop; });
    }
    
    function saveTimelineAsImage() {
        if (typeof html2canvas === 'undefined') { alert('画像保存機能の読み込みに失敗しました。'); return; }
        const filename = generateFilename('timeline');
        const captureTarget = dom.scoreTimelineContainer;
        const originalStyles = { border: captureTarget.style.border, maxHeight: captureTarget.style.maxHeight, overflowY: captureTarget.style.overflowY };
        captureTarget.style.border = '1px solid #dee2e6';
        captureTarget.style.maxHeight = 'none';
        captureTarget.style.overflowY = 'visible';
        const options = { scale: 2, backgroundColor: '#fcfcfc', useCORS: true, windowHeight: captureTarget.scrollHeight };
        html2canvas(captureTarget, options)
            .then(canvas => {
                const link = document.createElement('a');
                link.href = canvas.toDataURL('image/png');
                link.download = filename;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }).catch(err => { console.error('得点経過の画像保存に失敗しました:', err); alert('得点経過の画像保存に失敗しました。'); })
            .finally(() => {
                captureTarget.style.border = originalStyles.border;
                captureTarget.style.maxHeight = originalStyles.maxHeight;
                captureTarget.style.overflowY = originalStyles.overflowY;
            });
    }

    function saveMatchHistory() {
        try {
            let history = JSON.parse(localStorage.getItem('softTennisHistory_v2')) || [];
            const stateToSave = { ...state };
            const matchData = {
                id: state.id || Date.now(),
                matchInfo: state.matchInfo,
                teamNames: state.teamNames,
                mode: state.gameMode,
                players: state.players,
                score: [state.score.pairs[0].games, state.score.pairs[1].games],
                winnerPair: state.score.pairs[0].games > state.score.pairs[1].games ? 0 : 1,
                fullState: JSON.stringify(stateToSave)
            };
            const existingIndex = history.findIndex(item => item.id === matchData.id);
            if (existingIndex > -1) {
                history[existingIndex] = matchData;
            } else {
                history.unshift(matchData);
            }
            localStorage.setItem('softTennisHistory_v2', JSON.stringify(history));
        } catch (e) {
            console.error("履歴の保存に失敗しました:", e);
        }
    }

    function loadMatchHistory() {
        try {
            const history = JSON.parse(localStorage.getItem('softTennisHistory_v2')) || [];
            dom.selectAllHistory.checked = false;
            if (history.length === 0) {
                dom.historyList.innerHTML = '<p>まだ試合履歴がありません。</p>';
                return;
            }
            dom.historyList.innerHTML = history.map(match => {
                const getPlayerName = (index) => {
                    if (!match.players || !match.players[index]) return null;
                    return typeof match.players[index] === 'object' ? match.players[index].name : match.players[index];
                };
                const getPairNames = (pairIndex) => {
                    if (match.teamNames && match.teamNames[pairIndex]) return match.teamNames[pairIndex];
                    const players = pairIndex === 0 ? [getPlayerName(0), getPlayerName(1)] : [getPlayerName(2), getPlayerName(3)];
                    return players.filter(Boolean).join(' / ');
                };
                const pairAName = getPairNames(0), pairBName = getPairNames(1);
                const winnerTagA = match.winnerPair === 0 ? '<span class="winner-tag">WIN</span>' : '', winnerTagB = match.winnerPair === 1 ? '<span class="winner-tag">WIN</span>' : '';
                const dateValue = match.matchInfo ? match.matchInfo.date : (match.date || null);
                let dateDisplay = '日付不明';
                if (dateValue) {
                    const dateObj = new Date(dateValue + 'T00:00:00');
                    if (!isNaN(dateObj.getTime())) { dateDisplay = dateObj.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' }); }
                }
                const tournament = match.matchInfo ? match.matchInfo.tournament : '', round = match.matchInfo ? match.matchInfo.round : '';
                const matchInfoHtml = `<div class="history-match-info"><span>${dateDisplay}</span>${tournament ? `<span>${tournament}</span>` : ''}${round ? `<span>${round}</span>` : ''}</div>`;
                const restoreButtonHtml = match.fullState ? `<button class="control-button restore-btn" data-match-id="${match.id}">この試合を復元</button>` : '';
                return `<div class="history-item">
                            <input type="checkbox" class="history-checkbox" data-match-id="${match.id}">
                            <div class="history-details">
                                <div class="history-main-info">${matchInfoHtml}<div class="history-players"><span>${pairAName} ${winnerTagA}</span> vs <span>${pairBName} ${winnerTagB}</span><small>(${match.mode === 'doubles' ? 'ダブルス' : 'シングルス'})</small></div></div>
                                <div class="history-score">${match.score.join(' - ')}</div>
                            </div>
                            <div class="history-actions">${restoreButtonHtml}</div>
                        </div>`;
            }).join('');
        } catch (e) { console.error("履歴の読み込みに失敗しました:", e); dom.historyList.innerHTML = '<p>履歴の読み込みに失敗しました。</p>'; }
    }

    function restoreMatch(matchId) {
        if (!confirm('現在の試合内容は破棄されます。選択した試合を復元しますか？')) return;
        try {
            const history = JSON.parse(localStorage.getItem('softTennisHistory_v2')) || [];
            const matchData = history.find(m => m.id === matchId);
            if (!matchData || !matchData.fullState) { alert('復元データが見つかりませんでした。'); return; }
            state = JSON.parse(matchData.fullState);
            state.players.forEach(p => { if (!p.hand) p.hand = 'right'; });
            stateHistory = [JSON.parse(JSON.stringify(state))];
            dom.tournamentName.value = state.matchInfo.tournament || ''; dom.matchDate.value = state.matchInfo.date || ''; dom.matchRound.value = state.matchInfo.round || '';
            dom.gameMode.value = state.gameMode; dom.gameCount.value = state.winningGames; dom.startWithFinalGame.checked = state.isFinalGame;
            updateAllInputs();
            togglePlayerInputs(); updateDisplay();
            dom.historyModal.style.display = 'none';
            alert('試合を復元しました。');
        } catch (e) { console.error('試合の復元に失敗しました:', e); alert('試合の復元に失敗しました。'); }
    }

    function exportHistory(selectedIds = null) {
        let history = JSON.parse(localStorage.getItem('softTennisHistory_v2')) || [];
        if (selectedIds && selectedIds.length > 0) {
            history = history.filter(match => selectedIds.includes(match.id.toString()));
        }
        if (history.length === 0) {
            alert('エクスポートする履歴がありません。');
            return;
        }
        const header = 'id,fullState\n';
        const csvContent = history.map(match => `${match.id},"${match.fullState.replace(/"/g, '""')}"`).join('\n');
        const fullCsv = header + csvContent;
        const blob = new Blob(['\uFEFF' + fullCsv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `tennis_history_export_${new Date().toISOString().slice(0,10)}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    
    function importHistory(event) {
        const file = event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const text = e.target.result;
                const rows = text.split('\n');
                if (rows.length < 2 || !rows[0].trim().includes('id,fullState')) {
                    throw new Error('CSVの形式が正しくありません。');
                }
                let currentHistory = JSON.parse(localStorage.getItem('softTennisHistory_v2')) || [];
                const currentIds = new Set(currentHistory.map(m => m.id));
                const importedMatches = [];

                for(let i = 1; i < rows.length; i++) {
                    if(!rows[i]) continue;
                    const firstCommaIndex = rows[i].indexOf(',');
                    const id = parseInt(rows[i].substring(0, firstCommaIndex), 10);
                    
                    if (currentIds.has(id)) continue;

                    let fullState = rows[i].substring(firstCommaIndex + 1);
                    if (fullState.startsWith('"') && fullState.endsWith('"')) {
                        fullState = fullState.slice(1, -1).replace(/""/g, '"');
                    }
                    
                    const parsedState = JSON.parse(fullState);
                    
                    const matchData = {
                        id: id,
                        matchInfo: parsedState.matchInfo,
                        teamNames: parsedState.teamNames,
                        mode: parsedState.gameMode,
                        players: parsedState.players,
                        score: [parsedState.score.pairs[0].games, parsedState.score.pairs[1].games],
                        winnerPair: parsedState.score.pairs[0].games > parsedState.score.pairs[1].games ? 0 : 1,
                        fullState: fullState
                    };
                    importedMatches.push(matchData);
                }

                if (importedMatches.length === 0) {
                    alert('新しい試合履歴が見つかりませんでした。（既に存在するIDはスキップされます）');
                    return;
                }

                if (confirm(`${importedMatches.length}件の新しい試合履歴をインポートしますか？`)) {
                    const newHistory = [...currentHistory, ...importedMatches].sort((a,b) => b.id - a.id);
                    localStorage.setItem('softTennisHistory_v2', JSON.stringify(newHistory));
                    loadMatchHistory();
                    alert('履歴をインポートしました。');
                }
            } catch (error) {
                console.error('インポートエラー:', error);
                alert('ファイルの読み込みに失敗しました。形式が正しいか確認してください。');
            } finally {
                event.target.value = '';
            }
        };
        reader.readAsText(file, 'UTF-8');
    }
    
    function deleteSelectedHistory() {
        const selectedIds = Array.from(document.querySelectorAll('.history-checkbox:checked')).map(cb => cb.dataset.matchId);
        if (selectedIds.length === 0) {
            alert('削除する試合を選択してください。');
            return;
        }
        if (confirm(`選択した${selectedIds.length}件の試合履歴を削除しますか？この操作は元に戻せません。`)) {
            let history = JSON.parse(localStorage.getItem('softTennisHistory_v2')) || [];
            const newHistory = history.filter(match => !selectedIds.includes(match.id.toString()));
            localStorage.setItem('softTennisHistory_v2', JSON.stringify(newHistory));
            loadMatchHistory();
            alert('選択した履歴を削除しました。');
        }
    }

    function clearHistory() { if (confirm('本当にすべての試合履歴を削除しますか？この操作は元に戻せません。')) { localStorage.removeItem('softTennisHistory_v2'); loadMatchHistory(); } }
    
    function setInitialDate() {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        dom.matchDate.value = `${yyyy}-${mm}-${dd}`;
    }

    function updateMatchInfo() {
        if (!state || !state.matchInfo) return;
        state.matchInfo.date = dom.matchDate.value;
        state.matchInfo.tournament = dom.tournamentName.value;
        state.matchInfo.round = dom.matchRound.value;
        updateMatchInfoDisplay();
        saveState();
    }

    function updateMatchInfoDisplay() {
        const info = state.matchInfo;
        if (info.date) {
            const dateObj = new Date(info.date + 'T00:00:00');
            if (!isNaN(dateObj.getTime())) { dom.displayDate.textContent = dateObj.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });
            } else { dom.displayDate.textContent = info.date; }
        } else { dom.displayDate.textContent = ''; }
        dom.displayTournament.textContent = info.tournament;
        dom.displayRound.textContent = info.round;
    }
    
    function updatePointLogActorName(oldName, newName) {
        if (oldName === newName || !oldName) return;
        state.pointLog.forEach(log => {
            if (log.actor === oldName) log.actor = newName;
            if (log.server === oldName) log.server = newName;
            if (log.player === oldName) log.player = newName;
        });
    }

    // --- イベントリスナー ---
    window.onclick = function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = "none";
        }
    }
    dom.resetButton.addEventListener('click', initializeGame);
    dom.gameMode.addEventListener('change', initializeGame);
    dom.gameCount.addEventListener('change', updateWinningGames);
    dom.startWithFinalGame.addEventListener('change', initializeGame);
    dom.selectServerA.addEventListener('click', () => { dom.selectServerA.classList.add('active'); dom.selectServerB.classList.remove('active'); initializeGame(); });
    dom.selectServerB.addEventListener('click', () => { dom.selectServerB.classList.add('active'); dom.selectServerA.classList.remove('active'); initializeGame(); });
    dom.matchDate.addEventListener('change', updateMatchInfo);
    dom.tournamentName.addEventListener('change', updateMatchInfo);
    dom.matchRound.addEventListener('change', updateMatchInfo);
    dom.pairANameInput.addEventListener('change', (e) => {
        if (state.teamNames) {
            const newPairName = e.target.value;
            state.teamNames[0] = newPairName;
            const playerNames = newPairName.split('/');
            if (playerNames[0]) {
                const oldName = state.players[0].name;
                const newName = playerNames[0].trim();
                state.players[0].name = newName;
                updatePointLogActorName(oldName, newName);
            }
            if (state.gameMode === 'doubles' && playerNames[1]) {
                const oldName = state.players[1].name;
                const newName = playerNames[1].trim();
                state.players[1].name = newName;
                updatePointLogActorName(oldName, newName);
            }
            updateAllInputs();
            updateDisplay();
            saveState();
        }
    });
    dom.pairBNameInput.addEventListener('change', (e) => {
        if (state.teamNames) {
            const newPairName = e.target.value;
            state.teamNames[1] = newPairName;
            const playerNames = newPairName.split('/');
            if (playerNames[0]) {
                const oldName = state.players[2].name;
                const newName = playerNames[0].trim();
                state.players[2].name = newName;
                updatePointLogActorName(oldName, newName);
            }
            if (state.gameMode === 'doubles' && playerNames[1]) {
                const oldName = state.players[3].name;
                const newName = playerNames[1].trim();
                state.players[3].name = newName;
                updatePointLogActorName(oldName, newName);
            }
            updateAllInputs();
            updateDisplay();
            saveState();
        }
    });
    dom.undoButton.addEventListener('click', undoState);
    dom.swapButton.addEventListener('click', swapPairs);
    dom.letBtn.addEventListener('click', () => alert('レット！同じサービスをやり直してください。'));
    dom.faultBtn.addEventListener('click', () => {
        const server = state.players[state.currentServerPlayerIndex];
        if (state.serveState === 'First') {
            saveState();
            state.serveState = 'Second';
            const currentGameNumber = state.gameHistory.length + 1;
            state.pointLog.push({ type: 'serve', player: server.name, serve: '1st', result: 'fault', gameNumber: currentGameNumber });
            updateDisplay();
            saveState();
        } else {
            const winnerPair = 1 - server.pair;
            const log = { actor: server.name, reason: 'double_fault' };
            awardPoint(winnerPair, log);
        }
    });
    dom.firstServeInBtn.addEventListener('click', () => {
        saveState();
        const currentGameNumber = state.gameHistory.length + 1;
        state.pointLog.push({ type: 'serve', player: state.players[state.currentServerPlayerIndex].name, serve: '1st', result: 'in', gameNumber: currentGameNumber });
        showPointResultModal();
    });
    dom.modalCancelBtn.addEventListener('click', () => dom.pointResultModal.style.display = 'none');
    dom.showAnalysisBtn.addEventListener('click', () => { 
        setupGameSelector();
        displayAnalysis(analyzeMatchData('all')); 
        displayScoreTimeline();
    });
    dom.gameSelector.addEventListener('change', (e) => { displayAnalysis(analyzeMatchData(e.target.value)); });
    dom.closeAnalysisModal.addEventListener('click', () => dom.analysisModal.style.display = 'none');
    dom.saveImageButton.addEventListener('click', saveAsImage);
    dom.saveAnalysisImageButton.addEventListener('click', saveAnalysisAsImage);
    dom.saveTimelineImageButton.addEventListener('click', saveTimelineAsImage);
    dom.showHistoryBtn.addEventListener('click', () => { loadMatchHistory(); dom.historyModal.style.display = 'block'; });
    dom.closeHistoryModal.addEventListener('click', () => dom.historyModal.style.display = 'none');
    dom.showHelpBtn.addEventListener('click', () => dom.helpModal.style.display = 'block');
    dom.closeHelpModal.addEventListener('click', () => dom.helpModal.style.display = 'none');
    dom.clearHistoryBtn.addEventListener('click', clearHistory);
    dom.exportHistoryBtn.addEventListener('click', () => exportHistory());
    dom.importHistoryBtn.addEventListener('click', () => dom.importFile.click());
    dom.importFile.addEventListener('change', importHistory);
    dom.exportSelectedHistoryBtn.addEventListener('click', () => {
        const selectedIds = Array.from(document.querySelectorAll('.history-checkbox:checked')).map(cb => cb.dataset.matchId);
        exportHistory(selectedIds);
    });
    dom.deleteSelectedHistoryBtn.addEventListener('click', deleteSelectedHistory);
    dom.selectAllHistory.addEventListener('change', (e) => {
        document.querySelectorAll('.history-checkbox').forEach(cb => cb.checked = e.target.checked);
    });
    dom.historyList.addEventListener('click', (e) => { if (e.target.classList.contains('restore-btn')) { const matchId = parseInt(e.target.dataset.matchId, 10); restoreMatch(matchId); } });
    dom.tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            dom.tabButtons.forEach(btn => btn.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
            button.classList.add('active');
            document.getElementById(`tab-content-${button.dataset.tab}`).classList.add('active');
        });
    });
    Object.keys(dom.playerInputs).forEach(key => {
        const inputElement = dom.playerInputs[key];
        if (inputElement) {
            inputElement.addEventListener('change', (e) => {
                if (!state || !state.players) return;
                const playerIndexMap = { 'A1': 0, 'A2': 1, 'B1': 2, 'B2': 3 };
                const index = playerIndexMap[key];
                if (state.players[index]) {
                    const oldName = state.players[index].name;
                    const newName = e.target.value;
                    state.players[index].name = newName;
                    updatePointLogActorName(oldName, newName);
                    updateDisplay();
                    saveState();
                }
            });
        }
    });
    Object.keys(dom.handSelects).forEach(key => {
        const selectElement = dom.handSelects[key];
        if(selectElement) {
            selectElement.addEventListener('change', (e) => {
                if (!state || !state.players) return;
                const playerIndexMap = { 'A1': 0, 'A2': 1, 'B1': 2, 'B2': 3 };
                const index = playerIndexMap[key];
                if (state.players[index]) {
                    state.players[index].hand = e.target.value;
                    saveState();
                }
            });
        }
    });

    setInitialDate();
    initializeGame();
});