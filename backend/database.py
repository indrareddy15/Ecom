from motor.motor_asyncio import AsyncIOMotorClient
import os

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Collections
users_collection = db.users
products_collection = db.products
categories_collection = db.categories
carts_collection = db.carts
wishlists_collection = db.wishlists
orders_collection = db.orders
reviews_collection = db.reviews

async def create_indexes():
    """Create database indexes for better query performance"""
    await users_collection.create_index("email", unique=True)
    await products_collection.create_index("name")
    await products_collection.create_index("category_id")
    await orders_collection.create_index("user_id")
    await reviews_collection.create_index([("product_id", 1), ("user_id", 1)])
