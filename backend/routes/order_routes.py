from fastapi import APIRouter, HTTPException, status, Depends, Query
from models import Order, OrderStatus
from auth import get_current_user, get_current_admin
from database import orders_collection
from typing import List, Optional

router = APIRouter(prefix="/orders", tags=["Orders"])

@router.get("", response_model=List[Order])
async def get_user_orders(
    current_user: dict = Depends(get_current_user),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100)
):
    user_id = current_user["user_id"]
    orders = await orders_collection.find(
        {"user_id": user_id},
        {"_id": 0}
    ).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    
    return [Order(**o) for o in orders]

@router.get("/{order_id}", response_model=Order)
async def get_order(order_id: str, current_user: dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
    order = await orders_collection.find_one({"id": order_id, "user_id": user_id}, {"_id": 0})
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    return Order(**order)

@router.get("/admin/all", response_model=List[Order])
async def get_all_orders(
    current_admin: dict = Depends(get_current_admin),
    status_filter: Optional[OrderStatus] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100)
):
    query = {}
    if status_filter:
        query["status"] = status_filter
    
    orders = await orders_collection.find(
        query,
        {"_id": 0}
    ).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    
    return [Order(**o) for o in orders]

@router.put("/{order_id}/status")
async def update_order_status(
    order_id: str,
    new_status: OrderStatus,
    current_admin: dict = Depends(get_current_admin)
):
    from datetime import datetime, timezone
    
    result = await orders_collection.update_one(
        {"id": order_id},
        {"$set": {"status": new_status, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    return {"status": "success", "message": "Order status updated"}
