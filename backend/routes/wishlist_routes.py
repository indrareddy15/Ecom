from fastapi import APIRouter, HTTPException, status, Depends
from models import Wishlist
from auth import get_current_user
from database import wishlists_collection, products_collection
from datetime import datetime, timezone

router = APIRouter(prefix="/wishlist", tags=["Wishlist"])

@router.get("", response_model=Wishlist)
async def get_wishlist(current_user: dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
    wishlist = await wishlists_collection.find_one({"user_id": user_id}, {"_id": 0})
    
    if not wishlist:
        wishlist = {
            "user_id": user_id,
            "product_ids": [],
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
        await wishlists_collection.insert_one(wishlist)
    
    return Wishlist(**wishlist)

@router.post("/{product_id}", response_model=Wishlist)
async def add_to_wishlist(product_id: str, current_user: dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
    
    product = await products_collection.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    wishlist = await wishlists_collection.find_one({"user_id": user_id}, {"_id": 0})
    
    if not wishlist:
        wishlist = {"user_id": user_id, "product_ids": []}
    
    if product_id not in wishlist["product_ids"]:
        wishlist["product_ids"].append(product_id)
    
    wishlist["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    await wishlists_collection.update_one(
        {"user_id": user_id},
        {"$set": wishlist},
        upsert=True
    )
    
    return Wishlist(**wishlist)

@router.delete("/{product_id}", response_model=Wishlist)
async def remove_from_wishlist(product_id: str, current_user: dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
    
    wishlist = await wishlists_collection.find_one({"user_id": user_id}, {"_id": 0})
    if not wishlist:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Wishlist not found"
        )
    
    wishlist["product_ids"] = [pid for pid in wishlist["product_ids"] if pid != product_id]
    wishlist["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    await wishlists_collection.update_one(
        {"user_id": user_id},
        {"$set": wishlist}
    )
    
    return Wishlist(**wishlist)
