from fastapi import APIRouter, Depends, HTTPException
from pwdlib import PasswordHash
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from database import get_db
from database_models import UserDB
from models import ApiResponse, User, UserCreate, UserLogin

router = APIRouter(tags=["Users"])

password_hasher = PasswordHash.recommended()
# Checked when the email is unknown, so both failures take about the same time
DUMMY_HASH = password_hasher.hash("not-a-real-password")


def raise_duplicate() -> None:
    raise HTTPException(status_code=409, detail="An account with this email already exists.")


@router.post("/sign-up", response_model=ApiResponse[User], status_code=201)
def create_user(user_data: UserCreate, db: Session = Depends(get_db)):
    email = user_data.email.strip().lower()
    if db.scalar(select(UserDB).where(UserDB.email == email)):
        raise_duplicate()

    new_user = UserDB(
        full_name=user_data.full_name,
        email=email,
        password_hash=password_hasher.hash(user_data.password.get_secret_value()),
        currency=user_data.currency,
    )
    db.add(new_user)
    try:
        db.commit()
    except IntegrityError:
        # Another request added the same email between the check above and this commit
        db.rollback()
        raise_duplicate()
    db.refresh(new_user)
    return ApiResponse(
        status="success",
        message="User created successfully",
        isError=False,
        data=User.model_validate(new_user),
    )


@router.post("/login", response_model=ApiResponse[User])
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    email = credentials.email.strip().lower()
    user = db.scalar(select(UserDB).where(UserDB.email == email))

    stored_hash = user.password_hash if user else DUMMY_HASH
    password_ok = password_hasher.verify(credentials.password.get_secret_value(), stored_hash)
    if not user or not password_ok:
        # Same message for both, so nobody can find out which emails have accounts
        raise HTTPException(status_code=401, detail="Wrong email or password.")

    return ApiResponse(
        status="success",
        message="Signed in successfully",
        isError=False,
        data=User.model_validate(user),
    )
