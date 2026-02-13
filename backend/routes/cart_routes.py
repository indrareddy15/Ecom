from fastapi import APIRouter, HTTPException, status, Depends
from models import Cart, CartItemAdd, CartItemUpdate, CartItem
from auth import get_current_user
from database import carts_collection, products_collection
from datetime import datetime, timezone

router = APIRouter(prefix="/cart", tags=["Cart"])

@router.get("", response_model=Cart)
async def get_cart(current_user: dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
    cart = await carts_collection.find_one({"user_id": user_id}, {"_id": 0})
    
    if not cart:
        cart = {
            "user_id": user_id,
            "items": [],
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
        await carts_collection.insert_one(cart)
    
    return Cart(**cart)

@router.post("", response_model=Cart)
async def add_to_cart(item_data: CartItemAdd, current_user: dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
    
    product = await products_collection.find_one({"id": item_data.product_id}, {"_id": 0})
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    if product["stock"] < item_data.quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Insufficient stock"
        )
    
    cart = await carts_collection.find_one({"user_id": user_id}, {"_id": 0})
    
    if not cart:
        cart = {"user_id": user_id, "items": []}
    
    existing_item = next((item for item in cart["items"] if item["product_id"] == item_data.product_id), None)
    
    if existing_item:
        existing_item["quantity"] += item_data.quantity
    else:
        cart["items"].append({
            "product_id": item_data.product_id,
            "quantity": item_data.quantity,
            "price": product["price"]
        })
    
    cart["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    await carts_collection.update_one(
        {"user_id": user_id},
        {"$set": cart},
        upsert=True
    )
    
    return Cart(**cart)

@router.put("/{product_id}", response_model=Cart)
async def update_cart_item(product_id: str, item_data: CartItemUpdate, current_user: dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
    
    cart = await carts_collection.find_one({"user_id": user_id}, {"_id": 0})
    if not cart:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart not found"
        )
    
    item_found = False
    for item in cart["items"]:
        if item["product_id"] == product_id:
            item["quantity"] = item_data.quantity
            item_found = True
            break
    
    if not item_found:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Item not in cart"
        )
    
    cart["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    await carts_collection.update_one(
        {"user_id": user_id},
        {"$set": cart}
    )
    
    return Cart(**cart)

@router.delete("/{product_id}", response_model=Cart)
async def remove_from_cart(product_id: str, current_user: dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
    
    cart = await carts_collection.find_one({"user_id": user_id}, {"_id": 0})
    if not cart:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart not found"
        )
    
    cart["items"] = [item for item in cart["items"] if item["product_id"] != product_id]
    cart["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    await carts_collection.update_one(
        {"user_id": user_id},
        {"$set": cart}
    )
    
    return Cart(**cart)

@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
async def clear_cart(current_user: dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
    await carts_collection.update_one(
        {"user_id": user_id},
        {"$set": {"items": [], "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
