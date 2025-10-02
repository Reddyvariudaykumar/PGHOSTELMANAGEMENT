from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from pydantic import BaseModel
from typing import Optional, List
from app.db.session import get_db
from app.db.models import PG, VisitorInquiry
from app.api.dependencies import get_current_user

router = APIRouter()

class InquiryRequest(BaseModel):
    visitor_name: str
    visitor_contact: str
    message: str

@router.get("/pgs")
def search_pgs(
    city: Optional[str] = Query(None),
    state: Optional[str] = Query(None),
    min_rent: Optional[float] = Query(None),
    max_rent: Optional[float] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(PG).filter(PG.is_approved == True)
    
    if city:
        query = query.filter(PG.city.ilike(f"%{city}%"))
    
    if state:
        query = query.filter(PG.state.ilike(f"%{state}%"))
    
    pgs = query.all()
    
    if min_rent is not None or max_rent is not None:
        filtered_pgs = []
        for pg in pgs:
            if pg.rooms:
                min_pg_rent = min([room.monthly_rent for room in pg.rooms])
                max_pg_rent = max([room.monthly_rent for room in pg.rooms])
                
                if min_rent is not None and max_pg_rent < min_rent:
                    continue
                if max_rent is not None and min_pg_rent > max_rent:
                    continue
                
                filtered_pgs.append(pg)
        pgs = filtered_pgs
    
    return {"pgs": pgs, "count": len(pgs)}

@router.get("/pgs/{pg_id}")
def get_pg_details(pg_id: int, db: Session = Depends(get_db)):
    pg = db.query(PG).filter(PG.id == pg_id, PG.is_approved == True).first()
    if not pg:
        raise HTTPException(status_code=404, detail="PG not found")
    
    return {"pg": pg, "rooms": pg.rooms}

@router.post("/pgs/{pg_id}/inquiry")
def send_inquiry(
    pg_id: int,
    request: InquiryRequest,
    db: Session = Depends(get_db)
):
    pg = db.query(PG).filter(PG.id == pg_id).first()
    if not pg:
        raise HTTPException(status_code=404, detail="PG not found")
    
    inquiry = VisitorInquiry(
        pg_id=pg_id,
        visitor_name=request.visitor_name,
        visitor_contact=request.visitor_contact,
        message=request.message
    )
    
    db.add(inquiry)
    db.commit()
    db.refresh(inquiry)
    
    return {"message": "Inquiry sent successfully", "inquiry_id": inquiry.id}
