from sqlalchemy import Boolean, Column, Integer, String, Float, DateTime, ForeignKey, JSON, Text, Enum, Date
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime
import enum

Base = declarative_base()

class UserRole(str, enum.Enum):
    ADMIN = "Admin"
    OWNER = "Owner"
    GUEST = "Guest"
    VISITOR = "Visitor"

class GuestStatus(str, enum.Enum):
    PENDING = "pending"
    ACTIVE = "active"
    INACTIVE = "inactive"

class PaymentStatus(str, enum.Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"
    REFUNDED = "refunded"

class PaymentType(str, enum.Enum):
    RENT = "rent"
    ADVANCE = "advance"
    FINE = "fine"
    OTHER = "other"

class BookingType(str, enum.Enum):
    WASHING_SLOT = "washing_slot"
    ROOM_BOOKING = "room_booking"

class BookingStatus(str, enum.Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    CANCELLED = "cancelled"
    COMPLETED = "completed"

class ComplaintStatus(str, enum.Enum):
    OPEN = "open"
    IN_PROGRESS = "in_progress"
    RESOLVED = "resolved"
    CLOSED = "closed"

class FineStatus(str, enum.Enum):
    PENDING = "pending"
    PAID = "paid"
    WAIVED = "waived"

class Role(Base):
    __tablename__ = "roles"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), unique=True, nullable=False)
    
    users = relationship("User", back_populates="role")

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    phone = Column(String(20), nullable=True)
    password_hash = Column(String(255), nullable=False)
    display_name = Column(String(255), nullable=False)
    role_id = Column(Integer, ForeignKey("roles.id"), nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    pg_owner_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    role = relationship("Role", back_populates="users")
    owned_pgs = relationship("PG", back_populates="owner", foreign_keys="PG.owner_id")
    guest_records = relationship("Guest", back_populates="user", foreign_keys="Guest.user_id")
    payments = relationship("Payment", back_populates="user")
    bookings = relationship("Booking", back_populates="user")
    complaints = relationship("Complaint", back_populates="user")
    notifications = relationship("Notification", back_populates="user")

class PG(Base):
    __tablename__ = "pgs"
    
    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    address = Column(Text, nullable=False)
    city = Column(String(100), nullable=False, index=True)
    state = Column(String(100), nullable=False, index=True)
    pincode = Column(String(20), nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    amenities = Column(JSON, nullable=True)
    photos = Column(JSON, nullable=True)
    rent_rules = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    is_approved = Column(Boolean, default=False, index=True)
    
    owner = relationship("User", back_populates="owned_pgs", foreign_keys=[owner_id])
    rooms = relationship("Room", back_populates="pg", cascade="all, delete-orphan")
    guests = relationship("Guest", back_populates="pg", cascade="all, delete-orphan")
    bookings = relationship("Booking", back_populates="pg", cascade="all, delete-orphan")
    washing_slots = relationship("WashingSlot", back_populates="pg", cascade="all, delete-orphan")
    payments = relationship("Payment", back_populates="pg", cascade="all, delete-orphan")
    complaints = relationship("Complaint", back_populates="pg", cascade="all, delete-orphan")
    visitor_inquiries = relationship("VisitorInquiry", back_populates="pg", cascade="all, delete-orphan")

class Room(Base):
    __tablename__ = "rooms"
    
    id = Column(Integer, primary_key=True, index=True)
    pg_id = Column(Integer, ForeignKey("pgs.id"), nullable=False, index=True)
    room_type = Column(String(100), nullable=False)
    capacity = Column(Integer, nullable=False)
    available_count = Column(Integer, nullable=False)
    monthly_rent = Column(Float, nullable=False)
    deposit_amount = Column(Float, nullable=False)
    description = Column(Text, nullable=True)
    
    pg = relationship("PG", back_populates="rooms")
    guests = relationship("Guest", back_populates="room")

class Guest(Base):
    __tablename__ = "guests"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    pg_id = Column(Integer, ForeignKey("pgs.id"), nullable=False, index=True)
    room_id = Column(Integer, ForeignKey("rooms.id"), nullable=True)
    checkin_date = Column(Date, nullable=True)
    checkout_date = Column(Date, nullable=True)
    status = Column(String(20), default=GuestStatus.PENDING.value)
    approved_by_owner_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="guest_records", foreign_keys="Guest.user_id")
    pg = relationship("PG", back_populates="guests")
    room = relationship("Room", back_populates="guests")
    fines = relationship("Fine", back_populates="guest", cascade="all, delete-orphan")

class Booking(Base):
    __tablename__ = "bookings"
    
    id = Column(Integer, primary_key=True, index=True)
    pg_id = Column(Integer, ForeignKey("pgs.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    type = Column(String(50), nullable=False)
    start_time = Column(DateTime, nullable=False)
    end_time = Column(DateTime, nullable=False)
    status = Column(String(20), default=BookingStatus.PENDING.value)
    booking_data = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    pg = relationship("PG", back_populates="bookings")
    user = relationship("User", back_populates="bookings")

class WashingSlot(Base):
    __tablename__ = "washing_slots"
    
    id = Column(Integer, primary_key=True, index=True)
    pg_id = Column(Integer, ForeignKey("pgs.id"), nullable=False, index=True)
    date = Column(Date, nullable=False)
    slot_time = Column(String(50), nullable=False)
    capacity = Column(Integer, nullable=False, default=1)
    booked_count = Column(Integer, nullable=False, default=0)
    
    pg = relationship("PG", back_populates="washing_slots")

class Payment(Base):
    __tablename__ = "payments"
    
    id = Column(Integer, primary_key=True, index=True)
    pg_id = Column(Integer, ForeignKey("pgs.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    amount = Column(Float, nullable=False)
    currency = Column(String(10), default="USD")
    payment_provider = Column(String(50), nullable=False)
    provider_payment_id = Column(String(255), nullable=True, unique=True)
    status = Column(String(20), default=PaymentStatus.PENDING.value)
    type = Column(String(20), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    pg = relationship("PG", back_populates="payments")
    user = relationship("User", back_populates="payments")

class Complaint(Base):
    __tablename__ = "complaints"
    
    id = Column(Integer, primary_key=True, index=True)
    pg_id = Column(Integer, ForeignKey("pgs.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    status = Column(String(20), default=ComplaintStatus.OPEN.value)
    owner_response = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    pg = relationship("PG", back_populates="complaints")
    user = relationship("User", back_populates="complaints")

class VisitorInquiry(Base):
    __tablename__ = "visitor_inquiries"
    
    id = Column(Integer, primary_key=True, index=True)
    pg_id = Column(Integer, ForeignKey("pgs.id"), nullable=False, index=True)
    visitor_name = Column(String(255), nullable=False)
    visitor_contact = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    notified_owner = Column(Boolean, default=False)
    
    pg = relationship("PG", back_populates="visitor_inquiries")

class Fine(Base):
    __tablename__ = "fines"
    
    id = Column(Integer, primary_key=True, index=True)
    guest_id = Column(Integer, ForeignKey("guests.id"), nullable=False, index=True)
    amount = Column(Float, nullable=False)
    reason = Column(String(255), nullable=False)
    due_date = Column(Date, nullable=False)
    status = Column(String(20), default=FineStatus.PENDING.value)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    guest = relationship("Guest", back_populates="fines")

class Notification(Base):
    __tablename__ = "notifications"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    type = Column(String(50), nullable=False)
    message = Column(Text, nullable=False)
    is_sent = Column(Boolean, default=False)
    sent_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="notifications")
