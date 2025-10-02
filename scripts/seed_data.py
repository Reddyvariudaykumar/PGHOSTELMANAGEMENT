import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'backend'))

from app.db.session import SessionLocal
from app.db.models import Role, UserRole
from app.core.security import get_password_hash

def seed_roles():
    db = SessionLocal()
    
    roles_data = [
        {"name": UserRole.ADMIN.value},
        {"name": UserRole.OWNER.value},
        {"name": UserRole.GUEST.value},
        {"name": UserRole.VISITOR.value}
    ]
    
    for role_data in roles_data:
        existing = db.query(Role).filter(Role.name == role_data["name"]).first()
        if not existing:
            role = Role(**role_data)
            db.add(role)
            print(f"Created role: {role_data['name']}")
    
    db.commit()
    db.close()
    print("Roles seeded successfully!")

if __name__ == "__main__":
    seed_roles()
