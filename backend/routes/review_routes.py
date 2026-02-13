from fastapi import APIRouter, HTTPException, status, Depends
from models import Review, ReviewCreate
from auth import get_current_user
from database import reviews_collection, products_collection, users_collection
from datetime import datetime, timezone
from typing import List
import uuid

router = APIRouter(prefix="/reviews", tags=["Reviews"])

@router.get("/product/{product_id}", response_model=List[Review])
async def get_product_reviews(product_id: str):
    reviews = await reviews_collection.find(
        {"product_id": product_id},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    
    return [Review(**r) for r in reviews]

@router.post("", response_model=Review, status_code=status.HTTP_201_CREATED)
async def create_review(review_data: ReviewCreate, current_user: dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
    
    product = await products_collection.find_one({"id": review_data.product_id}, {"_id": 0})
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    existing_review = await reviews_collection.find_one(
        {"product_id": review_data.product_id, "user_id": user_id},
        {"_id": 0}
    )
    if existing_review:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already reviewed this product"
        )
    
    user = await users_collection.find_one({"id": user_id}, {"_id": 0})
    
    review_dict = review_data.model_dump()
    review_dict["id"] = str(uuid.uuid4())
    review_dict["user_id"] = user_id
    review_dict["user_name"] = user["full_name"]
    review_dict["created_at"] = datetime.now(timezone.utc).isoformat()
    
    await reviews_collection.insert_one(review_dict)
    
    reviews = await reviews_collection.find({"product_id": review_data.product_id}, {"_id": 0}).to_list(1000)
    avg_rating = sum(r["rating"] for r in reviews) / len(reviews) if reviews else 0
    
    await products_collection.update_one(
        {"id": review_data.product_id},
        {"$set": {"avg_rating": round(avg_rating, 2), "review_count": len(reviews)}}
    )
    
    return Review(**review_dict)
