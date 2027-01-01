from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from database import get_db
from database_models import AlertDB
from models import ApiResponse, Alert, AlertCreate

router = APIRouter(tags=["Alerts"])


@router.get("/alerts", response_model=ApiResponse[list[Alert]])
def get_alerts(db: Session = Depends(get_db)):
    # Lowest level first, the order the "Alert me at" menu shows them in
    rows = db.scalars(select(AlertDB).order_by(AlertDB.percent.asc())).all()
    return ApiResponse(
        status="success",
        message="Alerts fetched successfully",
        isError=False,
        data=[Alert.model_validate(row) for row in rows],
    )


@router.post("/alert", response_model=ApiResponse[Alert], status_code=201)
def create_alert(alert_data: AlertCreate, db: Session = Depends(get_db)):
    # One alert per level
    duplicate = db.scalar(select(AlertDB).where(AlertDB.percent == alert_data.percent))
    if duplicate:
        raise_duplicate(duplicate.percent)

    new_alert = AlertDB(**alert_data.model_dump())
    db.add(new_alert)
    try:
        db.commit()
    except IntegrityError:
        # Another request added the same level between the check above and this commit
        db.rollback()
        raise_duplicate(alert_data.percent)
    db.refresh(new_alert)
    return ApiResponse(
        status="success",
        message="Alert created successfully",
        isError=False,
        data=Alert.model_validate(new_alert),
    )


def raise_duplicate(percent: int) -> None:
    raise HTTPException(
        status_code=409,
        detail=f"You already have an alert at {percent}%.",
    )


@router.patch("/alert/default/{alert_id}", response_model=ApiResponse[Alert])
def set_default_alert(alert_id: UUID, db: Session = Depends(get_db)):
    alert = db.get(AlertDB, alert_id)
    if alert is None:
        raise HTTPException(status_code=404, detail="Alert not found")

    if not alert.is_default:
        # Clear the old default first: the database allows only one at a time
        db.execute(update(AlertDB).where(AlertDB.is_default.is_(True)).values(is_default=False))
        alert.is_default = True
        try:
            db.commit()
        except IntegrityError:
            # Another request changed the default at the same moment
            db.rollback()
            raise HTTPException(status_code=409, detail="The default was just changed. Please try again.")
        db.refresh(alert)

    return ApiResponse(
        status="success",
        message="Default alert updated successfully",
        isError=False,
        data=Alert.model_validate(alert),
    )


@router.delete("/alert/{alert_id}", response_model=ApiResponse[Alert])
def delete_alert(alert_id: UUID, db: Session = Depends(get_db)):
    alert = db.get(AlertDB, alert_id)
    if alert is None:
        raise HTTPException(status_code=404, detail="Alert not found")

    # Budgets without their own level use the default, so it has to stay
    if alert.is_default:
        raise HTTPException(
            status_code=409,
            detail=f"{alert.percent}% is the default. Make another level the default first.",
        )

    # Built before deleting: the row can't be read once it's gone
    deleted_alert = Alert.model_validate(alert)

    db.delete(alert)
    db.commit()

    return ApiResponse(
        status="success",
        message=f"{deleted_alert.percent}% alert deleted successfully",
        isError=False,
        data=deleted_alert,
    )