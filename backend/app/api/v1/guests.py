from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, date
from app.db.session import get_db
from app.db.models import Guest, Complaint, Booking, WashingSlot, BookingType, BookingStatus, ComplaintStatus, GuestStatus
from app.api.dependencies import get_current_user, require_role, User

router = APIRouter()

class GuestApplicationRequest(BaseModel):
    pg_id: int
    room_id: Optional[int] = None
    checkin_date: date

class ComplaintRequest(BaseModel):
    pg_id: int
    title: str
    description: str

class BookWashingSlotRequest(BaseModel):
    washing_slot_id: int

@router.get("/me")
def get_my_guest_details(
    current_user: User = Depends(require_role("Guest")),
    db: Session = Depends(get_db)
):
    guest_record = db.query(Guest).filter(
        Guest.user_id == current_user.id,
        Guest.status == GuestStatus.ACTIVE.value
    ).first()
    
    if not guest_record:
        return {"message": "No active guest record found", "guest": None}
    
    return {
        "guest": guest_record,
        "pg": guest_record.pg,
        "room": guest_record.room
    }

@router.post("/apply")
def apply_as_guest(
    request: GuestApplicationRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    existing = db.query(Guest).filter(
        Guest.user_id == current_user.id,
        Guest.pg_id == request.pg_id,
        Guest.status.in_([GuestStatus.PENDING.value, GuestStatus.ACTIVE.value])
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Already applied or active in this PG")
    
    new_guest = Guest(
        user_id=current_user.id,
        pg_id=request.pg_id,
        room_id=request.room_id,
        checkin_date=request.checkin_date,
        status=GuestStatus.PENDING.value
    )
    
    db.add(new_guest)
    db.commit()
    db.refresh(new_guest)
    
    return {"message": "Guest application submitted", "guest_id": new_guest.id}

@router.post("/complaints")
def raise_complaint(
    request: ComplaintRequest,
    current_user: User = Depends(require_role("Guest")),
    db: Session = Depends(get_db)
):
    guest = db.query(Guest).filter(
        Guest.user_id == current_user.id,
        Guest.pg_id == request.pg_id,
        Guest.status == GuestStatus.ACTIVE.value
    ).first()
    
    if not guest:
        raise HTTPException(status_code=403, detail="Not an active guest in this PG")
    
    complaint = Complaint(
        pg_id=request.pg_id,
        user_id=current_user.id,
        title=request.title,
        description=request.description,
        status=ComplaintStatus.OPEN.value
    )
    
    db.add(complaint)
    db.commit()
    db.refresh(complaint)
    
    return {"message": "Complaint raised successfully", "complaint_id": complaint.id}

@router.post("/washing/book")
def book_washing_slot(
    request: BookWashingSlotRequest,
    current_user: User = Depends(require_role("Guest")),
    db: Session = Depends(get_db)
):
    slot = db.query(WashingSlot).filter(WashingSlot.id == request.washing_slot_id).first()
    if not slot:
        raise HTTPException(status_code=404, detail="Washing slot not found")
    
    guest = db.query(Guest).filter(
        Guest.user_id == current_user.id,
        Guest.pg_id == slot.pg_id,
        Guest.status == GuestStatus.ACTIVE.value
    ).first()
    
    if not guest:
        raise HTTPException(status_code=403, detail="Not an active guest in this PG")
    
    if slot.booked_count >= slot.capacity:
        raise HTTPException(status_code=400, detail="Slot is fully booked")
    
    booking = Booking(
        pg_id=slot.pg_id,
        user_id=current_user.id,
        type=BookingType.WASHING_SLOT.value,
        start_time=datetime.combine(slot.date, datetime.min.time()),
        end_time=datetime.combine(slot.date, datetime.min.time()),
        status=BookingStatus.CONFIRMED.value,
        booking_data={"washing_slot_id": slot.id, "slot_time": slot.slot_time}
    )
    
    slot.booked_count += 1
    
    db.add(booking)
    db.commit()
    db.refresh(booking)
    
    return {"message": "Washing slot booked successfully", "booking_id": booking.id}
