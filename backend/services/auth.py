"""
Authentication service — login, register, refresh, forgot/reset password.
"""
import re
import secrets
from datetime import datetime, timedelta, timezone
from uuid import uuid4

from sqlalchemy.ext.asyncio import AsyncSession

from core.security import verify_password, hash_password, create_token_pair, decode_token
from core.exceptions import UnauthorizedError, ConflictError
from core.logging import get_logger
from models.organization import Organization
from models.user import User
from repositories.users import UserRepository
from repositories.organizations import OrganizationRepository
from schemas.auth import TokenResponse, UserInToken, RegisterRequest, ChangePasswordRequest

logger = get_logger(__name__)


class AuthService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.users = UserRepository(session)
        self.orgs = OrganizationRepository(session)

    async def register(self, data: RegisterRequest) -> TokenResponse:
        """Create a new organization and admin user, return tokens."""
        existing = await self.users.get_by_email(data.email)
        if existing:
            raise ConflictError("An account with this email already exists")

        # Build a unique org slug
        slug_base = re.sub(r"[^a-z0-9]+", "-", data.organization_name.lower()).strip("-")
        slug = f"{slug_base}-{uuid4().hex[:6]}"

        org = Organization(name=data.organization_name, slug=slug)
        self.session.add(org)
        await self.session.flush()

        user = User(
            organization_id=org.id,
            email=data.email,
            name=data.name,
            role="admin",
            hashed_password=hash_password(data.password),
        )
        self.session.add(user)
        await self.session.commit()
        await self.session.refresh(user)

        logger.info("user_registered", user_id=user.id, org_id=org.id)
        tokens = create_token_pair(user.id, org.id, user.role)
        return TokenResponse(
            **tokens,
            user=UserInToken(
                id=user.id,
                email=user.email,
                name=user.name,
                role=user.role,
                organization_id=org.id,
                org_name=org.name,
            ),
        )

    async def login(self, email: str, password: str) -> TokenResponse:
        user = await self.users.get_by_email(email)
        if not user or not user.hashed_password:
            raise UnauthorizedError("Invalid credentials")
        if not verify_password(password, user.hashed_password):
            raise UnauthorizedError("Invalid credentials")
        if not user.is_active:
            raise UnauthorizedError("Account is deactivated")

        await self.users.update_last_login(user.id)
        logger.info("user_login", user_id=user.id, org_id=user.organization_id)

        org = await self.orgs.get_by_id(user.organization_id)
        tokens = create_token_pair(user.id, user.organization_id, user.role)
        return TokenResponse(
            **tokens,
            user=UserInToken(
                id=user.id,
                email=user.email,
                name=user.name,
                role=user.role,
                organization_id=user.organization_id,
                org_name=org.name if org else "",
            ),
        )

    async def forgot_password(self, email: str) -> dict:
        """
        Generate a password reset token and store it on the user record.
        Always returns 202 — never reveals whether the email exists.
        In production, send this token via email; here we return it directly for dev use.
        """
        user = await self.users.get_by_email(email)
        if user:
            reset_token = secrets.token_urlsafe(32)
            expires_at = datetime.now(timezone.utc) + timedelta(hours=1)
            await self.users.set_reset_token(user.id, reset_token, expires_at)
            logger.info("password_reset_requested", user_id=user.id)
            # In production: send email with reset link. For dev: return the token.
            return {
                "message": "If this email exists, a reset link has been sent.",
                "dev_token": reset_token,  # Remove in production
            }
        return {"message": "If this email exists, a reset link has been sent."}

    async def reset_password(self, token: str, new_password: str) -> dict:
        """Validate reset token, update password, clear the token."""
        user = await self.users.get_by_reset_token(token)
        if not user:
            raise UnauthorizedError("Invalid or expired reset token")
        if user.reset_token_expires_at and user.reset_token_expires_at < datetime.now(timezone.utc):
            raise UnauthorizedError("Reset token has expired")

        await self.users.update_password(user.id, hash_password(new_password))
        logger.info("password_reset_complete", user_id=user.id)
        return {"message": "Password updated successfully"}

    async def change_password(self, data: ChangePasswordRequest) -> dict:
        """Allow a user to change their password by supplying their current password."""
        user = await self.users.get_by_email(data.email)
        if not user or not user.hashed_password:
            raise UnauthorizedError("Invalid credentials")
        if not verify_password(data.current_password, user.hashed_password):
            raise UnauthorizedError("Current password is incorrect")
        if not user.is_active:
            raise UnauthorizedError("Account is deactivated")

        await self.users.update_password(user.id, hash_password(data.new_password))
        logger.info("password_changed", user_id=user.id, org_id=user.organization_id)
        return {"message": "Password updated successfully"}

    async def refresh(self, refresh_token: str) -> TokenResponse:
        from jose import JWTError
        try:
            payload = decode_token(refresh_token)
        except JWTError:
            raise UnauthorizedError("Invalid or expired refresh token")

        if payload.get("type") != "refresh":
            raise UnauthorizedError("Token is not a refresh token")

        user = await self.users.get_by_id(payload["sub"])
        if not user or not user.is_active:
            raise UnauthorizedError("User not found or deactivated")

        tokens = create_token_pair(user.id, user.organization_id, user.role)
        return TokenResponse(
            **tokens,
            user=UserInToken(
                id=user.id,
                email=user.email,
                name=user.name,
                role=user.role,
                organization_id=user.organization_id,
            ),
        )
