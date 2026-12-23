import asyncio
import json
import os
from pathlib import Path

from aiogram import Bot, Dispatcher, F
from aiogram.filters import CommandStart
from aiogram.types import (
    InlineKeyboardButton,
    InlineKeyboardMarkup,
    Message,
    WebAppInfo,
)
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
SCORES_FILE = BASE_DIR / "scores.json"

load_dotenv(BASE_DIR / ".env")

BOT_TOKEN = os.getenv("BOT_TOKEN", "").strip()
GAME_URL = os.getenv("GAME_URL", "").strip()

if not BOT_TOKEN:
    raise RuntimeError("Не задан BOT_TOKEN в .env")

dp = Dispatcher()


def load_scores() -> dict[str, dict]:
    if not SCORES_FILE.exists():
        return {}
    try:
        return json.loads(SCORES_FILE.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        return {}


def save_scores(scores: dict[str, dict]) -> None:
    SCORES_FILE.write_text(
        json.dumps(scores, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )


@dp.message(CommandStart())
async def cmd_start(message: Message) -> None:
    if not GAME_URL.startswith("https://"):
        await message.answer("GAME_URL должен начинаться с https://")
        return

    keyboard = InlineKeyboardMarkup(
        inline_keyboard=[
            [
                InlineKeyboardButton(
                    text="Играть",
                    web_app=WebAppInfo(url=GAME_URL),
                )
            ]
        ]
    )
    await message.answer(
        "Запускай игру и попробуй побить рекорд:",
        reply_markup=keyboard,
    )


@dp.message(F.web_app_data)
async def handle_web_app_data(message: Message) -> None:
    raw = message.web_app_data.data
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        await message.answer("Не удалось прочитать результат игры.")
        return

    if data.get("type") != "game_over":
        return

    try:
        score = int(data.get("score", 0))
        client_best = int(data.get("bestScore", score))
    except (TypeError, ValueError):
        await message.answer("Некорректный формат счёта.")
        return

    if score < 0 or score > 10_000_000 or client_best < 0 or client_best > 10_000_000:
        await message.answer("Результат не прошёл проверку.")
        return

    user = message.from_user
    user_id = str(user.id) if user else "unknown"
    username = (user.username or user.full_name or "Игрок") if user else "Игрок"

    scores = load_scores()
    prev_best = int(scores.get(user_id, {}).get("best", 0))
    best = max(prev_best, score, client_best)

    scores[user_id] = {
        "name": username,
        "best": best,
        "last": score,
    }
    save_scores(scores)

    await message.answer(
        f"Результат сохранён!\n"
        f"Очки за забег: <b>{score}</b>\n"
        f"Рекорд: <b>{best}</b>",
        parse_mode="HTML",
    )


async def main() -> None:
    bot = Bot(token=BOT_TOKEN)
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())