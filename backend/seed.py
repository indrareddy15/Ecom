import asyncio
import os
import sys
from datetime import datetime, timezone
import uuid
from passlib.context import CryptContext

sys.path.append('/app/backend')

from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path('/app/backend')
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def seed_data():
    print("Seeding database...")
    
    admin_user = {
        "id": str(uuid.uuid4()),
        "email": "admin@maison.com",
        "full_name": "Admin User",
        "role": "admin",
        "hashed_password": pwd_context.hash("admin123"),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    user = {
        "id": str(uuid.uuid4()),
        "email": "user@example.com",
        "full_name": "Demo User",
        "role": "user",
        "hashed_password": pwd_context.hash("user123"),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.delete_many({})
    await db.users.insert_many([admin_user, user])
    print(f"✓ Created admin (admin@maison.com / admin123) and user (user@example.com / user123)")
    
    categories = [
        {"id": str(uuid.uuid4()), "name": "Watches", "description": "Luxury timepieces", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Handbags", "description": "Designer handbags", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Jewelry", "description": "Fine jewelry", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Accessories", "description": "Luxury accessories", "created_at": datetime.now(timezone.utc).isoformat()},
    ]
    
    await db.categories.delete_many({})
    await db.categories.insert_many(categories)
    print(f"✓ Created {len(categories)} categories")
    
    products = [
        {
            "id": str(uuid.uuid4()),
            "name": "Royal Oak Chronograph",
            "description": "Exquisite timepiece crafted with precision. Featuring Swiss automatic movement and sapphire crystal.",
            "price": 125000,
            "category_id": categories[0]["id"],
            "image_url": "https://images.unsplash.com/photo-1729078946291-b52ee44fd818?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
            "stock": 10,
            "featured": True,
            "avg_rating": 0.0,
            "review_count": 0,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Heritage Leather Bag",
            "description": "Handcrafted Italian leather handbag. Classic design meets modern functionality.",
            "price": 85000,
            "category_id": categories[1]["id"],
            "image_url": "https://images.unsplash.com/photo-1732613838357-b6f6931cdb97?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
            "stock": 15,
            "featured": True,
            "avg_rating": 0.0,
            "review_count": 0,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Diamond Tennis Bracelet",
            "description": "18K white gold bracelet featuring brilliant-cut diamonds. A timeless treasure.",
            "price": 250000,
            "category_id": categories[2]["id"],
            "image_url": "https://images.unsplash.com/photo-1749125380446-60fd7c5ba4cb?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
            "stock": 5,
            "featured": True,
            "avg_rating": 0.0,
            "review_count": 0,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Metropolitan Clutch",
            "description": "Evening clutch in premium leather. Perfect for sophisticated occasions.",
            "price": 45000,
            "category_id": categories[1]["id"],
            "image_url": "https://images.unsplash.com/photo-1611688599669-e0d5a0497670?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
            "stock": 20,
            "featured": True,
            "avg_rating": 0.0,
            "review_count": 0,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Signature Chronometer",
            "description": "Limited edition chronometer with exhibition caseback. Masterful engineering.",
            "price": 95000,
            "category_id": categories[0]["id"],
            "image_url": "https://images.unsplash.com/photo-1729078946291-b52ee44fd818?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
            "stock": 8,
            "featured": True,
            "avg_rating": 0.0,
            "review_count": 0,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Sapphire Pendant Necklace",
            "description": "Ceylon sapphire surrounded by diamonds. Elegance redefined.",
            "price": 180000,
            "category_id": categories[2]["id"],
            "image_url": "https://images.unsplash.com/photo-1749125380446-60fd7c5ba4cb?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
            "stock": 6,
            "featured": False,
            "avg_rating": 0.0,
            "review_count": 0,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
    ]
    
    await db.products.delete_many({})
    await db.products.insert_many(products)
    print(f"✓ Created {len(products)} products")
    
    print("\n✅ Database seeded successfully!")
    print("\nCredentials:")
    print("  Admin: admin@maison.com / admin123")
    print("  User:  user@example.com / user123")

if __name__ == "__main__":
    asyncio.run(seed_data())
