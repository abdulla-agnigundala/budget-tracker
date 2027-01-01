import datetime
from uuid import UUID

from typing import Annotated, Generic, Literal, TypeVar

from pydantic import BaseModel, ConfigDict, Field, SecretStr, StringConstraints, field_validator

T = TypeVar("T")


class UserCreate(BaseModel):
    """Fields the client sends when signing up."""

    full_name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]
    email: str
    password: SecretStr = Field(min_length=8, max_length=128)
    currency: Literal["INR", "USD", "EUR", "GBP"] = "INR"

    # The same rule as the sign-up screen, for anyone calling the API directly
    @field_validator("password")
    @classmethod
    def check_password(cls, value: SecretStr) -> SecretStr:
        password = value.get_secret_value()
        if not any(c.isdigit() for c in password):
            raise ValueError("Add a number.")
        if all(c.isalnum() or c.isspace() for c in password):
            raise ValueError("Add a symbol.")
        return value


class UserLogin(BaseModel):
    """Fields the client sends when signing in."""

    email: str
    # No minimum: a short password is simply wrong
    password: SecretStr = Field(max_length=128)


class User(BaseModel):
    """A stored user, as the API returns it. Never includes the password."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    full_name: str
    email: str
    currency: str


class TransactionCreate(BaseModel):
    """Fields the client sends when creating a transaction (no id)."""

    type: str
    date: datetime.date
    description: str
    category: str
    payment_method: str
    amount: float
    repeat: str
    receipt: str | None = None
    notes: str | None = None


class Transactions(TransactionCreate):
    """A stored transaction, with a server-generated UUID."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID

BudgetPeriod = Literal["weekly", "monthly", "quarterly", "yearly"]


class BudgetCreate(BaseModel):
    """Fields the client sends when creating a budget (no id)."""

    category: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=40)]
    # Same ceiling as the NUMERIC(12, 2) column, so a huge number is a 422, not a 500
    limit_amount: Annotated[float, Field(gt=0, le=9_999_999_999.99)]
    period: BudgetPeriod = "monthly"
    # Warn once spending reaches this share of the limit (1 to 100)
    alert_percent: Annotated[int, Field(ge=1, le=100)] = 80
    # Carry what wasn't spent into the next period
    roll_unused_amount: bool = True

class Budget(BudgetCreate):
    """A stored budget, with a server-generated UUID."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID



# category
CategoryType = Literal["expense", "income"]  # spelled like a transaction's type
# The colours offered in the Add category dialog
CategoryColor = Literal["teal-dark", "teal", "mint", "rust", "orange", "purple", "blue", "slate"]


class CategoryCreate(BaseModel):
    """Fields the client sends when creating a category (no id)."""

    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=40)]
    # Defaults match the database's, so a client that sends only a name still works
    type: CategoryType = "expense"
    color: CategoryColor = "slate"


class Category(CategoryCreate):
    """A stored category, with a server-generated UUID."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID


class AlertCreate(BaseModel):
    """Fields the client sends when creating an alert level (no id)."""

    # A whole percentage of a budget's limit, like a budget's alert_percent
    percent: Annotated[int, Field(ge=1, le=100)]


class Alert(AlertCreate):
    """A stored alert, with a server-generated UUID."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime.datetime
    # Only PATCH /alert/default/{id} changes this, so a new alert can't become a second default
    is_default: bool

class TotalIncomeResponse(BaseModel):
    """Response model for total income report."""

    total_income: float
    average_income: float

class TotalSpendingResponse(BaseModel):
    """Response model for total spending report."""

    total_spending: float
    average_spending: float

class BiggestSpendingResponse(BaseModel):
    """Response model for the biggest spending month report."""

    amount: float  # total spending in that month
    month: str  # e.g. "December"
    category: str

class MonthlySpendingResponse(BaseModel):
    """One row of the monthly spending report: a calendar month, or a week
    (1-7, 8-14, 15-21, 22-end) for a one-month report."""

    start_date: datetime.date  # first day of the month or week
    end_date: datetime.date  # last day of the month or week
    income: float
    expenses: float
    saved: float  # income - expenses
    savings_rate: float | None  # saved / income, as a decimal (0.25 = 25%); None without income

class WhereMoneyWentResponse(BaseModel):
    """Total spending in one category for the report period."""

    category: str  # e.g. "Food & groceries"; "Uncategorised" for a blank category
    amount: float  # total spent in that category

class DashboardIncome(BaseModel):
    """Total income in present month"""
    amount: float
    categories: list[str]
    dates: list[datetime.date]

class DashboardSpending(BaseModel):
    """Spending from the 1st of this month through today, compared with the
    same days of last month."""
    amount: float  # spent this month so far
    percentage: float | None  # change vs the same days last month; None when last month had no spending
    is_raised: bool  # True when spending is higher than the same days last month
    last_month: str  # e.g. "November"

class DashboardSpendingByCategory(BaseModel):
    """One monthly budget with what has been spent against it this month so far."""
    id: UUID  # the budget's id
    category: str  # the budget's category, e.g. "Food & groceries"
    spending: float  # spent in that category from the 1st of this month through today; 0 if nothing
    budget: float  # the budget's monthly limit
    alert_percent: int  # warn once spending reaches this share of the limit (1 to 100)

# Generic API response model
class ApiResponse(BaseModel, Generic[T]):
    """Standard shape for every API response."""

    status: str  # "success" or "error"
    message: str
    isError: bool
    data: T | None = None
