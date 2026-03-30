from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import random

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class GameState(BaseModel):
    board: list
    difficulty: str

def check_winner(board):
    wins = [
        [0,1,2],[3,4,5],[6,7,8],
        [0,3,6],[1,4,7],[2,5,8],
        [0,4,8],[2,4,6]
    ]
    for w in wins:
        if board[w[0]] == board[w[1]] == board[w[2]] != "":
            return board[w[0]]
    if "" not in board:
        return "Draw"
    return None

def minimax(board, is_max):
    winner = check_winner(board)
    if winner == "X": return -10
    if winner == "O": return 10
    if winner == "Draw": return 0

    if is_max:
        best = -1000
        for i in range(9):
            if board[i] == "":
                board[i] = "O"
                best = max(best, minimax(board, False))
                board[i] = ""
        return best
    else:
        best = 1000
        for i in range(9):
            if board[i] == "":
                board[i] = "X"
                best = min(best, minimax(board, True))
                board[i] = ""
        return best

def best_move(board):
    best_val = -1000
    move = -1
    for i in range(9):
        if board[i] == "":
            board[i] = "O"
            move_val = minimax(board, False)
            board[i] = ""
            if move_val > best_val:
                best_val = move_val
                move = i
    return move

def random_move(board):
    empty = [i for i in range(9) if board[i] == ""]
    return random.choice(empty)

@app.get("/")
def home():
    return {"message": "Cyber Defender AI Running"}

@app.post("/move")
def ai_move(state: GameState):
    if state.difficulty == "easy":
        move = random_move(state.board)
    else:
        move = best_move(state.board)
    return {"move": move}