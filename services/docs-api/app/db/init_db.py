"""Seed script — optionally bootstraps the first admin user from the environment.

Set ADMIN_EMAIL and ADMIN_PASSWORD to create an admin account on startup.
If a user with that email already exists it is left unchanged: its password is
never overwritten and no user is promoted or demoted automatically.
"""

import asyncio

import structlog
from sqlalchemy import select

from app.core.config import settings
from app.core.database import AsyncSessionLocal
from app.core.security import hash_password
from app.models.user import User

log = structlog.get_logger(__name__)

MIN_ADMIN_PASSWORD_LENGTH = 12


async def init_db():
    admin_email = settings.ADMIN_EMAIL.strip().lower()
    admin_password = settings.ADMIN_PASSWORD

    if not admin_email:
        log.info("admin_seed_skipped", reason="ADMIN_EMAIL not set")
        return

    async with AsyncSessionLocal() as session:
        result = await session.execute(select(User).where(User.email == admin_email))
        admin_user = result.scalar_one_or_none()

        if admin_user:
            # Never promote an existing account automatically: it may have been
            # self-registered by someone else before the admin was seeded.
            if admin_user.role != "admin":
                log.warning(
                    "admin_seed_email_taken",
                    email=admin_email,
                    hint="promote this user manually if it is really yours",
                )
            return

        if len(admin_password) < MIN_ADMIN_PASSWORD_LENGTH:
            log.error(
                "admin_seed_skipped",
                reason=f"ADMIN_PASSWORD must be at least {MIN_ADMIN_PASSWORD_LENGTH} characters",
            )
            return

        session.add(
            User(
                email=admin_email,
                full_name="Platform Administrator",
                hashed_password=hash_password(admin_password),
                role="admin",
                is_active=True,
                is_verified=True,
            )
        )
        await session.commit()
        log.info("admin_created", email=admin_email)


if __name__ == "__main__":
    asyncio.run(init_db())
