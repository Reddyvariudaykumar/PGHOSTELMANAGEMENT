from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.db.session import get_db
from app.db.models import PG, User
from app.api.dependencies import require_role

router = APIRouter()

class ApprovePGRequest(BaseModel):
    pg_id: int
    approved: bool

@router.get("/pgs/pending")
def get_pending_pgs(
    current_user: User = Depends(require_role("Admin")),
    db: Session = Depends(get_db)
):
    pending_pgs = db.query(PG).filter(PG.is_approved == False).all()
    return {"pgs": pending_pgs, "count": len(pending_pgs)}

@router.post("/pgs/approve")
def approve_pg(
    request: ApprovePGRequest,
    current_user: User = Depends(require_role("Admin")),
    db: Session = Depends(get_db)
):
    pg = db.query(PG).filter(PG.id == request.pg_id).first()
    if not pg:
        raise HTTPException(status_code=404, detail="PG not found")
    
    pg.is_approved = request.approved
    db.commit()
    db.refresh(pg)
    
    return {"message": "PG approval status updated", "pg": pg}

@router.get("/users")
def list_users(
    current_user: User = Depends(require_role("Admin")),
    db: Session = Depends(get_db)
):
    users = db.query(User).all()
    return {"users": users, "count": len(users)}

@router.put("/users/{user_id}/active")
def toggle_user_active(
    user_id: int,
    is_active: bool,
    current_user: User = Depends(require_role("Admin")),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.is_active = is_active
    db.commit()
    db.refresh(user)
    
    return {"message": "User status updated", "user": user}
