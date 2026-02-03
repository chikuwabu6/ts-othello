import { useState, useCallback } from 'react';
import './App.css';

// --- 型定義 ---
type Player = 1 | 2; // 1: 黒, 2: 白
type CellState = Player | 0; // 0: 空

interface Pos {
  y: number;
  x: number;
}

const BOARD_SIZE = 8;

function App() {
  // --- 状態（State）管理 ---
  const [board, setBoard] = useState<CellState[][]>(() => {
    // 初期盤面の生成
    const initialBoard = Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(0));
    initialBoard[3][3] = 2; initialBoard[3][4] = 1;
    initialBoard[4][3] = 1; initialBoard[4][4] = 2;
    return initialBoard;
  });

  const [turn, setTurn] = useState<Player>(1);
  // --- ロジック ---
  const getFlipList = (y: number, x: number, currentPlayer: Player, currentBoard: CellState[][]): Pos[] => {
    const directions = [
      [-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]
    ];
    let totalFlip: Pos[] = [];
    const opponent = 3 - currentPlayer as Player;

    directions.forEach(([dy, dx]) => {
      let ty = y + dy;
      let tx = x + dx;
      let line: Pos[] = [];

      while (ty >= 0 && ty < BOARD_SIZE && tx >= 0 && tx < BOARD_SIZE && currentBoard[ty][tx] === opponent) {
        line.push({ y: ty, x: tx });
        ty += dy;
        tx += dx;
      }
      if (ty >= 0 && ty < BOARD_SIZE && tx >= 0 && tx < BOARD_SIZE && currentBoard[ty][tx] === currentPlayer) {
        totalFlip = [...totalFlip, ...line];
      }
    });
    return totalFlip;
  };

  const handleClick = (y: number, x: number) => {
    if (board[y][x] !== 0) return;

    const flipList = getFlipList(y, x, turn, board);
    if (flipList.length === 0) return;

    // 盤面の更新（Reactでは新しい配列を作ってセットする必要がある）
    const newBoard = board.map(row => [...row]);
    newBoard[y][x] = turn;
    flipList.forEach(pos => {
      newBoard[pos.y][pos.x] = turn;
    });

    setBoard(newBoard);
    setTurn(3 - turn as Player);
  };

  // スコア計算
  const blackCount = board.flat().filter(cell => cell === 1).length;
  const whiteCount = board.flat().filter(cell => cell === 2).length;
  return (
    <div className="container">
      <div className="info">次は: {turn === 1 ? "黒" : "白"}</div>
      <div className="board">
        {board.map((row, y) => (
          row.map((cell, x) => (
            <div key={`${y}-${x}`} className="cell" onClick={() => handleClick(y, x)}>
              {cell !== 0 && (
                <div className={`stone ${cell === 1 ? 'black' : 'white'}`} />
              )}
            </div>
          ))
        ))}
      </div>
      <div className="info">黒: {blackCount} | 白: {whiteCount}</div>
    </div>
  );
}

export default App;