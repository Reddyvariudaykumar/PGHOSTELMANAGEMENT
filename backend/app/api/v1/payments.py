from fastapi import APIRouter, Depends, HTTPException, Request, Header
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from app.db.session import get_db
from app.db.models import Payment, PaymentStatus, PaymentType, Guest
from app.api.dependencies import get_current_user, User
from app.core.config import settings
import stripe

router = APIRouter()

stripe.api_key = settings.STRIPE_SECRET_KEY

class CheckoutRequest(BaseModel):
    pg_id: int
    amount: float
    payment_type: str
    currency: str = "USD"

@router.post("/checkout")
def create_checkout(
    request: CheckoutRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not stripe.api_key:
        raise HTTPException(status_code=500, detail="Stripe is not configured")
    
    payment = Payment(
        pg_id=request.pg_id,
        user_id=current_user.id,
        amount=request.amount,
        currency=request.currency,
        payment_provider="stripe",
        status=PaymentStatus.PENDING.value,
        type=request.payment_type
    )
    
    db.add(payment)
    db.commit()
    db.refresh(payment)
    
    try:
        checkout_session = stripe.checkout.Session.create(
            payment_method_types=['card'],
            line_items=[{
                'price_data': {
                    'currency': request.currency.lower(),
                    'product_data': {
                        'name': f'{request.payment_type.capitalize()} Payment',
                    },
                    'unit_amount': int(request.amount * 100),
                },
                'quantity': 1,
            }],
            mode='payment',
            success_url=f"{settings.FRONTEND_URL}/payment/success?session_id={{CHECKOUT_SESSION_ID}}",
            cancel_url=f"{settings.FRONTEND_URL}/payment/cancel",
            metadata={
                'payment_id': str(payment.id),
                'user_id': str(current_user.id)
            }
        )
        
        payment.provider_payment_id = checkout_session.id
        db.commit()
        
        return {
            "checkout_url": checkout_session.url,
            "session_id": checkout_session.id,
            "payment_id": payment.id
        }
    except Exception as e:
        db.delete(payment)
        db.commit()
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/webhook")
async def stripe_webhook(request: Request, db: Session = Depends(get_db)):
    payload = await request.body()
    sig_header = request.headers.get('stripe-signature')
    
    if not settings.STRIPE_WEBHOOK_SECRET:
        event = stripe.Event.construct_from(
            stripe.util.json.loads(payload), stripe.api_key
        )
    else:
        try:
            event = stripe.Webhook.construct_event(
                payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
            )
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid payload")
        except stripe.error.SignatureVerificationError:
            raise HTTPException(status_code=400, detail="Invalid signature")
    
    if event['type'] == 'checkout.session.completed':
        session = event['data']['object']
        payment_id = session.get('metadata', {}).get('payment_id')
        
        if payment_id:
            payment = db.query(Payment).filter(Payment.id == int(payment_id)).first()
            if payment:
                payment.status = PaymentStatus.COMPLETED.value
                payment.provider_payment_id = session['id']
                db.commit()
    
    return {"status": "success"}

@router.get("/status/{payment_id}")
def get_payment_status(
    payment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    payment = db.query(Payment).filter(
        Payment.id == payment_id,
        Payment.user_id == current_user.id
    ).first()
    
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    
    return {"payment": payment}
