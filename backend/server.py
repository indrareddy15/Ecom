from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from database import create_indexes
from routes import auth_routes, product_routes, category_routes, cart_routes, wishlist_routes, payment_routes, order_routes, review_routes, admin_routes

app = FastAPI(title="Premium E-commerce API", version="1.0.0")

api_router = APIRouter(prefix="/api")

@api_router.get("/")
async def root():
    return {"message": "Premium E-commerce API", "status": "running"}

api_router.include_router(auth_routes.router)
api_router.include_router(product_routes.router)
api_router.include_router(category_routes.router)
api_router.include_router(cart_routes.router)
api_router.include_router(wishlist_routes.router)
api_router.include_router(payment_routes.router)
api_router.include_router(order_routes.router)
api_router.include_router(review_routes.router)
api_router.include_router(admin_routes.router)

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_event():
    await create_indexes()
    logger.info("Database indexes created")

@app.on_event("shutdown")
async def shutdown_db_client():
    from database import client
    client.close()