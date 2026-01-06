import React, { useState, useEffect } from 'react';
import './App.css';

// Square Component for each cell
function Square({ value, onSquareClick, isWinning }) {
  return (
    <button 
      className={`square ${isWinning ? 'winning-square' : ''}`}
      onClick={onSquareClick}
    >
      {value}
    </button>
  );
}

// Board Component
function Board({ xIsNext, squares, onPlay, winningLine }) {
  const handleClick = (i) => {
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? 'X' : 'O';
    onPlay(nextSquares);
  };

  const renderSquare = (i) => {
    return (
      <Square
        key={i}
        value={squares[i]}
        onSquareClick={() => handleClick(i)}
        isWinning={winningLine && winningLine.includes(i)}
      />
    );
  };

  return (
    <div className="board">
      {[0, 1, 2].map(row => (
        <div key={row} className="board-row">
          {[0, 1, 2].map(col => renderSquare(row * 3 + col))}
        </div>
      ))}
    </div>
  );
}

// Main Game Component
function Game() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const [gameMode, setGameMode] = useState('player'); // 'player' or 'computer'
  const [isGameActive, setIsGameActive] = useState(true);
  const [score, setScore] = useState({ x: 0, o: 0, ties: 0 });
  
  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];
  
  const { winner, winningLine } = calculateWinner(currentSquares) || {};
  
  // Handle computer move when it's computer's turn
  useEffect(() => {
    if (gameMode === 'computer' && !xIsNext && isGameActive && !winner) {
      const timer = setTimeout(() => {
        makeComputerMove();
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [xIsNext, isGameActive, winner, gameMode, currentSquares]);
  
  const makeComputerMove = () => {
    if (winner || !isGameActive) return;
    
    const availableMoves = currentSquares
      .map((square, index) => (square === null ? index : null))
      .filter(val => val !== null);
    
    if (availableMoves.length === 0) return;
    
    // Simple AI: Try to win, block player, or make random move
    let move;
    
    // Try to win
    move = findWinningMove(currentSquares, 'O');
    
    // Block player's winning move
    if (!move) {
      move = findWinningMove(currentSquares, 'X');
    }
    
    // If no winning/blocking move, make random move
    if (!move) {
      const randomIndex = Math.floor(Math.random() * availableMoves.length);
      move = availableMoves[randomIndex];
    }
    
    const nextSquares = currentSquares.slice();
    nextSquares[move] = 'O';
    handlePlay(nextSquares);
  };
  
  const findWinningMove = (squares, player) => {
    for (let i = 0; i < squares.length; i++) {
      if (squares[i] === null) {
        const tempSquares = squares.slice();
        tempSquares[i] = player;
        if (calculateWinner(tempSquares)) {
          return i;
        }
      }
    }
    return null;
  };
  
  const handlePlay = (nextSquares) => {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  };
  
  const jumpTo = (nextMove) => {
    setCurrentMove(nextMove);
  };
  
  const resetGame = () => {
    setHistory([Array(9).fill(null)]);
    setCurrentMove(0);
    setIsGameActive(true);
  };
  
  const handleGameModeChange = (mode) => {
    setGameMode(mode);
    resetGame();
  };
  
  const startNewGame = () => {
    resetGame();
    // Update score if there was a winner
    if (winner) {
      setScore(prev => {
        const newScore = {...prev};
        if (winner === 'X') newScore.x += 1;
        else if (winner === 'O') newScore.o += 1;
        return newScore;
      });
    } else if (currentSquares.every(square => square !== null)) {
      // It's a tie
      setScore(prev => ({...prev, ties: prev.ties + 1}));
    }
  };
  
  const moves = history.map((squares, move) => {
    let description;
    if (move > 0) {
      description = `Go to move #${move}`;
    } else {
      description = 'Go to game start';
    }
    return (
      <li key={move}>
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });
  
  let status;
  if (winner) {
    status = `Winner: ${winner}`;
    if (isGameActive) {
      setIsGameActive(false);
    }
  } else if (currentSquares.every(square => square !== null)) {
    status = 'Game ended in a draw!';
    if (isGameActive) {
      setIsGameActive(false);
    }
  } else {
    status = `Next player: ${xIsNext ? 'X' : (gameMode === 'computer' ? 'Computer (O)' : 'O')}`;
  }
  
  return (
    <div className="game">
      <div className="game-header">
        <h1>Tic-Tac-Toe</h1>
        <div className="game-mode-selector">
          <button 
            className={gameMode === 'player' ? 'active' : ''}
            onClick={() => handleGameModeChange('player')}
          >
            Player vs Player
          </button>
          <button 
            className={gameMode === 'computer' ? 'active' : ''}
            onClick={() => handleGameModeChange('computer')}
          >
            Player vs Computer
          </button>
        </div>
      </div>
      
      <div className="game-content">
        <div className="game-board">
          <div className="status">{status}</div>
          <Board 
            xIsNext={xIsNext} 
            squares={currentSquares} 
            onPlay={handlePlay}
            winningLine={winningLine}
          />
          <div className="game-controls">
            <button onClick={startNewGame} className="new-game-btn">
              {winner || !isGameActive ? 'Play Again' : 'Restart Game'}
            </button>
            <button onClick={resetGame} className="reset-btn">
              Reset
            </button>
          </div>
        </div>
        
        <div className="game-info">
          <div className="score-board">
            <h3>Score Board</h3>
            <div className="score-item">
              <span className="player-x">X (Player)</span>
              <span className="score-value">{score.x}</span>
            </div>
            <div className="score-item">
              <span className="player-o">O ({gameMode === 'computer' ? 'Computer' : 'Player'})</span>
              <span className="score-value">{score.o}</span>
            </div>
            <div className="score-item">
              <span className="ties">Ties</span>
              <span className="score-value">{score.ties}</span>
            </div>
          </div>
          
          <div className="move-history">
            <h3>Move History</h3>
            <ol>{moves}</ol>
          </div>
        </div>
      </div>
      
      <div className="game-footer">
        <p>Click on any empty square to make a move. The first player to get 3 in a row wins!</p>
        <p className="game-mode-indicator">
          Current Mode: <strong>{gameMode === 'player' ? 'Player vs Player' : 'Player vs Computer'}</strong>
        </p>
      </div>
    </div>
  );
}

// Helper function to calculate winner
function calculateWinner(squares) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6] // diagonals
  ];
  
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return {
        winner: squares[a],
        winningLine: lines[i]
      };
    }
  }
  return null;
}

// Main App Component
function App() {
  return (
    <div className="app">
      <Game />
    </div>
  );
}

export default App;