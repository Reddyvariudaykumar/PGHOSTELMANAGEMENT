from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from app.db.session import get_db
from app.db.models import PG, Room, Guest, User, GuestStatus
from app.api.dependencies import get_current_user, require_role

router = APIRouter()

class CreatePGRequest(BaseModel):
    title: str
    description: Optional[str] = None
    address: str
    city: str
    state: str
    pincode: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    amenities: Optional[dict] = None
    photos: Optional[List[str]] = None
    rent_rules: Optional[dict] = None

class CreateRoomRequest(BaseModel):
    room_type: str
    capacity: int
    available_count: int
    monthly_rent: float
    deposit_amount: float
    description: Optional[str] = None

class ApproveGuestRequest(BaseModel):
    guest_id: int
    approved: bool

@router.post("/pgs")
def create_pg(
    request: CreatePGRequest,
    current_user: User = Depends(require_role("Owner")),
    db: Session = Depends(get_db)
):
    new_pg = PG(
        owner_id=current_user.id,
        title=request.title,
        description=request.description,
        address=request.address,
        city=request.city,
        state=request.state,
        pincode=request.pincode,
        latitude=request.latitude,
        longitude=request.longitude,
        amenities=request.amenities,
        photos=request.photos,
        rent_rules=request.rent_rules
    )
    
    db.add(new_pg)
    db.commit()
    db.refresh(new_pg)
    
    return {"id": new_pg.id, "message": "PG created successfully", "pg": new_pg}

@router.get("/pgs")
def list_owner_pgs(
    current_user: User = Depends(require_role("Owner")),
    db: Session = Depends(get_db)
):
    pgs = db.query(PG).filter(PG.owner_id == current_user.id).all()
    return {"pgs": pgs}

@router.put("/pgs/{pg_id}")
def update_pg(
    pg_id: int,
    request: CreatePGRequest,
    current_user: User = Depends(require_role("Owner")),
    db: Session = Depends(get_db)
):
    pg = db.query(PG).filter(PG.id == pg_id, PG.owner_id == current_user.id).first()
    if not pg:
        raise HTTPException(status_code=404, detail="PG not found")
    
    for key, value in request.dict(exclude_unset=True).items():
        setattr(pg, key, value)
    
    db.commit()
    db.refresh(pg)
    
    return {"message": "PG updated successfully", "pg": pg}

@router.post("/pgs/{pg_id}/rooms")
def create_room(
    pg_id: int,
    request: CreateRoomRequest,
    current_user: User = Depends(require_role("Owner")),
    db: Session = Depends(get_db)
):
    pg = db.query(PG).filter(PG.id == pg_id, PG.owner_id == current_user.id).first()
    if not pg:
        raise HTTPException(status_code=404, detail="PG not found")
    
    new_room = Room(
        pg_id=pg_id,
        room_type=request.room_type,
        capacity=request.capacity,
        available_count=request.available_count,
        monthly_rent=request.monthly_rent,
        deposit_amount=request.deposit_amount,
        description=request.description
    )
    
    db.add(new_room)
    db.commit()
    db.refresh(new_room)
    
    return {"id": new_room.id, "message": "Room created successfully", "room": new_room}

@router.post("/pgs/{pg_id}/approve-guest")
def approve_guest(
    pg_id: int,
    request: ApproveGuestRequest,
    current_user: User = Depends(require_role("Owner")),
    db: Session = Depends(get_db)
):
    pg = db.query(PG).filter(PG.id == pg_id, PG.owner_id == current_user.id).first()
    if not pg:
        raise HTTPException(status_code=404, detail="PG not found")
    
    guest = db.query(Guest).filter(Guest.id == request.guest_id, Guest.pg_id == pg_id).first()
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")
    
    if request.approved:
        guest.status = GuestStatus.ACTIVE.value
        guest.approved_by_owner_id = current_user.id
    else:
        guest.status = GuestStatus.INACTIVE.value
    
    db.commit()
    db.refresh(guest)
    
    return {"message": "Guest approval status updated", "guest": guest}

@router.get("/pgs/{pg_id}/guests")
def list_pg_guests(
    pg_id: int,
    current_user: User = Depends(require_role("Owner")),
    db: Session = Depends(get_db)
):
    pg = db.query(PG).filter(PG.id == pg_id, PG.owner_id == current_user.id).first()
    if not pg:
        raise HTTPException(status_code=404, detail="PG not found")
    
    guests = db.query(Guest).filter(Guest.pg_id == pg_id).all()
    return {"guests": guests}
