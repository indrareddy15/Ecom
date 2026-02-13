from fastapi import APIRouter, Depends
from auth import get_current_admin
from database import orders_collection, users_collection, products_collection
from models import SalesAnalytics
from datetime import datetime, timezone, timedelta
from typing import List

router = APIRouter(prefix="/admin", tags=["Admin"])

@router.get("/analytics", response_model=SalesAnalytics)
async def get_analytics(current_admin: dict = Depends(get_current_admin)):
    all_orders = await orders_collection.find({"status": "paid"}, {"_id": 0}).to_list(10000)
    
    total_revenue = sum(order["total_amount"] for order in all_orders)
    total_orders = len(all_orders)
    
    total_users = await users_collection.count_documents({})
    total_products = await products_collection.count_documents({})
    
    now = datetime.now(timezone.utc)
    monthly_data = {}
    for i in range(12):
        month_start = (now - timedelta(days=30 * i)).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        month_key = month_start.strftime("%b %Y")
        monthly_data[month_key] = 0
    
    for order in all_orders:
        order_date = datetime.fromisoformat(order["created_at"])
        month_key = order_date.strftime("%b %Y")
        if month_key in monthly_data:
            monthly_data[month_key] += order["total_amount"]
    
    monthly_revenue = [{"month": k, "revenue": v} for k, v in sorted(monthly_data.items(), reverse=True)[:6]]
    monthly_revenue.reverse()
    
    product_sales = {}
    for order in all_orders:
        for item in order["items"]:
            pid = item["product_id"]
            if pid not in product_sales:
                product_sales[pid] = {"product_id": pid, "name": item["product_name"], "total_sold": 0, "revenue": 0}
            product_sales[pid]["total_sold"] += item["quantity"]
            product_sales[pid]["revenue"] += item["price"] * item["quantity"]
    
    top_products = sorted(product_sales.values(), key=lambda x: x["revenue"], reverse=True)[:5]
    
    return SalesAnalytics(
        total_revenue=total_revenue,
        total_orders=total_orders,
        total_users=total_users,
        total_products=total_products,
        monthly_revenue=monthly_revenue,
        top_products=top_products
    )

@router.get("/users")
async def get_all_users(current_admin: dict = Depends(get_current_admin)):
    users = await users_collection.find({}, {"_id": 0, "hashed_password": 0}).to_list(1000)
    return users
