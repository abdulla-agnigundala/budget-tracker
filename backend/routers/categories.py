from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from database import get_db
from database_models import BudgetDB, CategoryDB, TransactionDB
from models import ApiResponse, Category, CategoryCreate

router = APIRouter(tags=["Categories"])


@router.get("/categories", response_model=ApiResponse[list[Category]])
def get_categories(db: Session = Depends(get_db)):
    # Oldest first, in the order they were created
    rows = db.scalars(select(CategoryDB).order_by(CategoryDB.created_at.asc())).all()
    return ApiResponse(
        status="success",
        message="Categories fetched successfully",
        isError=False,
        data=[Category.model_validate(row) for row in rows],
    )


@router.post("/category", response_model=ApiResponse[Category], status_code=201)
def create_category(category_data: CategoryCreate, db: Session = Depends(get_db)):
    # One category per name, ignoring case: "food" and "Food" are the same category
    duplicate = db.scalar(
        select(CategoryDB).where(
            func.lower(CategoryDB.name) == category_data.name.lower(),
        )
    )
    if duplicate:
        raise HTTPException(
            status_code=409,
            detail=f"You already have a category named {duplicate.name}.",
        )

    new_category = CategoryDB(**category_data.model_dump())
    db.add(new_category)
    db.commit()
    db.refresh(new_category)
    return ApiResponse(
        status="success",
        message="Category created successfully",
        isError=False,
        data=Category.model_validate(new_category),
    )


@router.put("/category/{category_id}", response_model=ApiResponse[Category])
def edit_category(category_id: UUID, edit_data: CategoryCreate, db: Session = Depends(get_db)):
    category = db.get(CategoryDB, category_id)
    if not category:
        raise HTTPException(status_code=404, detail="Category not found.")

    # Same rule as create: names are unique ignoring case, but a category may keep its own name
    duplicate = db.scalar(
        select(CategoryDB).where(
            func.lower(CategoryDB.name) == edit_data.name.lower(),
            CategoryDB.id != category_id,
        )
    )
    if duplicate:
        raise HTTPException(
            status_code=409,
            detail=f"You already have a category named {duplicate.name}.",
        )

    # Transactions and budgets store the category's name, matched ignoring case,
    # so a rename moves them to the new name in the same commit
    if edit_data.name != category.name:
        old_name = category.name.lower()
        db.execute(
            update(TransactionDB)
            .where(func.lower(TransactionDB.category) == old_name)
            .values(category=edit_data.name)
        )
        db.execute(
            update(BudgetDB)
            .where(func.lower(BudgetDB.category) == old_name)
            .values(category=edit_data.name)
        )

    for field, value in edit_data.model_dump().items():
        setattr(category, field, value)

    db.commit()
    db.refresh(category)
    return ApiResponse(
        status="success",
        message="Category updated successfully",
        isError=False,
        data=Category.model_validate(category),
    )


@router.delete("/category/{category_id}", response_model=ApiResponse[Category])
def delete_category(category_id: UUID, db: Session = Depends(get_db)):
    category = db.get(CategoryDB, category_id)
    if not category:
        raise HTTPException(status_code=404, detail="Category not found.")

    # Budgets and transactions store the category's name, matched ignoring case.
    # A category still in use can't be deleted, or they would point at a name with no category.
    name = category.name.lower()
    budget = db.scalar(select(BudgetDB).where(func.lower(BudgetDB.category) == name))
    if budget:
        raise HTTPException(
            status_code=409,
            detail=f"{category.name} has a budget. Delete the budget first.",
        )

    transaction_count = db.scalar(
        select(func.count()).select_from(TransactionDB).where(func.lower(TransactionDB.category) == name)
    )
    if transaction_count:
        used_by = "1 transaction. Move it" if transaction_count == 1 else f"{transaction_count} transactions. Move them"
        raise HTTPException(
            status_code=409,
            detail=f"{category.name} is used by {used_by} to another category first.",
        )

    # Built before deleting: the row can't be read once it's gone
    deleted_category = Category.model_validate(category)

    db.delete(category)
    db.commit()
    return ApiResponse(
        status="success",
        message="Category deleted successfully",
        isError=False,
        data=deleted_category,
    )
