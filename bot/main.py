import asyncio
import os
from dotenv import load_dotenv
from aiogram import Bot, Dispatcher
from aiogram.filters import CommandStart
from aiogram.types import (
    InlineKeyboardButton,
    InlineKeyboardMarkup,
    Message,
    WebAppInfo,
)

load_dotenv()

BOT_TOKEN = os.getenv("BOT_TOKEN", "")
GAME_URL = os.getenv("GAME_URL", "")

dp = Dispatcher()


@dp.message(CommandStart())
async def cmd_start(message: Message) -> None:
    if not GAME_URL.startswith("https://"):
        await message.answer(
            "GAME_URL должен начинаться с https://. Задай его в .env (например, через Cloudflare Tunnel или ngrok)."
        )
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
        "Привет! Нажми кнопку ниже, чтобы открыть мини-игру:",
        reply_markup=keyboard,
    )


async def main() -> None:
    if not BOT_TOKEN:
        raise RuntimeError("Не задан BOT_TOKEN в .env")

    bot = Bot(token=BOT_TOKEN)
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())