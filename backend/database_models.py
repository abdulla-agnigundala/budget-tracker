import datetime
import uuid
from decimal import Decimal

from sqlalchemy import Boolean, Date, DateTime, Index, Integer, Numeric, String, false, func, text
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class UserDB(Base):
    """Database table for user accounts."""

    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    full_name: Mapped[str] = mapped_column(String, nullable=False)
    # Saved in lowercase, so the same address can't sign up twice
    email: Mapped[str] = mapped_column(String, nullable=False, unique=True)
    # The hash, never the password itself
    password_hash: Mapped[str] = mapped_column(String, nullable=False)
    # Currency code, e.g. "INR"
    currency: Mapped[str] = mapped_column(String(3), nullable=False, server_default="INR")
    created_at: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )



class TransactionDB(Base):
    """Database table for income and expense transactions."""

    __tablename__ = "transactions"

    id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    type: Mapped[str] = mapped_column(String, nullable=False)
    date: Mapped[datetime.date] = mapped_column(Date, nullable=False)
    description: Mapped[str] = mapped_column(String, nullable=False)
    category: Mapped[str] = mapped_column(String, nullable=False)
    payment_method: Mapped[str] = mapped_column(String, nullable=False)
    # Numeric keeps money exact (no float rounding errors)
    amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    repeat: Mapped[str] = mapped_column(String, nullable=False)
    receipt: Mapped[str | None] = mapped_column(String, nullable=True)
    notes: Mapped[str | None] = mapped_column(String, nullable=True)

class BudgetDB(Base):
    """Database table for budgets."""

    __tablename__ = "budgets"

    id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    category: Mapped[str] = mapped_column(String, nullable=False)
    limit_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    period: Mapped[str] = mapped_column(String, nullable=False)  # "weekly", "monthly", "quarterly" or "yearly"
    alert_percent: Mapped[int] = mapped_column(Integer, nullable=False, default=80)  # 1 to 100
    roll_unused_amount: Mapped[bool] = mapped_column(nullable=False, default=True)


class CategoryDB(Base):
    """Database table for categories."""

    __tablename__ = "categories"

    id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    name: Mapped[str] = mapped_column(String, nullable=False)
    created_at: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    # "expense" or "income", spelled like a transaction's type
    type: Mapped[str] = mapped_column(String, nullable=False, server_default="expense")
    # Colour id from the Add category dialog, e.g. "purple"; existing rows get the neutral "slate"
    color: Mapped[str] = mapped_column(String, nullable=False, server_default="slate")


class AlertDB(Base):
    """Database table for alert levels, the percentages offered in a budget's "Alert me at" menu."""

    __tablename__ = "alerts"

    id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    # Share of a budget's limit, 1 to 100. Unique: the database itself refuses a second alert at the same level
    percent: Mapped[int] = mapped_column(Integer, nullable=False, unique=True)
    created_at: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    # The level used when a budget doesn't set its own
    is_default: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, server_default=false()
    )

    # At most one default: the index covers only the rows where is_default is true
    __table_args__ = (
        Index("one_default_alert", "is_default", unique=True, postgresql_where=text("is_default")),
    )
