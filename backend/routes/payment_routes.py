from fastapi import APIRouter, HTTPException, status, Depends, Request
from models import PaymentCreate, PaymentVerify, Order, OrderStatus, OrderItem
from auth import get_current_user
from database import orders_collection, products_collection, carts_collection
from datetime import datetime, timezone
import razorpay
import os
import uuid
import hmac
import hashlib

router = APIRouter(prefix="/payments", tags=["Payments"])

RAZORPAY_KEY_ID = os.environ.get("RAZORPAY_KEY_ID")
RAZORPAY_KEY_SECRET = os.environ.get("RAZORPAY_KEY_SECRET")

razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))

@router.post("/create-order")
async def create_payment_order(payment_data: PaymentCreate, current_user: dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
    
    amount_paise = int(payment_data.amount * 100)
    
    razorpay_order = razorpay_client.order.create({
        "amount": amount_paise,
        "currency": "INR",
        "payment_capture": 1
    })
    
    order_items = []
    for item in payment_data.order_items:
        product = await products_collection.find_one({"id": item.product_id}, {"_id": 0})
        if product:
            order_items.append({
                "product_id": item.product_id,
                "product_name": product["name"],
                "quantity": item.quantity,
                "price": item.price
            })
    
    order_dict = {
        "id": str(uuid.uuid4()),
        "user_id": user_id,
        "items": order_items,
        "total_amount": payment_data.amount,
        "status": OrderStatus.PENDING,
        "address": payment_data.address.model_dump(),
        "razorpay_order_id": razorpay_order["id"],
        "payment_id": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    
    await orders_collection.insert_one(order_dict)
    
    return {
        "order_id": razorpay_order["id"],
        "amount": razorpay_order["amount"],
        "currency": razorpay_order["currency"],
        "key_id": RAZORPAY_KEY_ID,
        "db_order_id": order_dict["id"]
    }

@router.post("/verify")
async def verify_payment(payment_data: PaymentVerify, current_user: dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
    
    signature_string = f"{payment_data.razorpay_order_id}|{payment_data.razorpay_payment_id}"
    expected_signature = hmac.new(
        RAZORPAY_KEY_SECRET.encode(),
        signature_string.encode(),
        hashlib.sha256
    ).hexdigest()
    
    if expected_signature != payment_data.razorpay_signature:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Payment verification failed"
        )
    
    order = await orders_collection.find_one({"razorpay_order_id": payment_data.razorpay_order_id}, {"_id": 0})
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    await orders_collection.update_one(
        {"razorpay_order_id": payment_data.razorpay_order_id},
        {
            "$set": {
                "status": OrderStatus.PAID,
                "payment_id": payment_data.razorpay_payment_id,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }
        }
    )
    
    for item in order["items"]:
        await products_collection.update_one(
            {"id": item["product_id"]},
            {"$inc": {"stock": -item["quantity"]}}
        )
    
    await carts_collection.update_one(
        {"user_id": user_id},
        {"$set": {"items": [], "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    return {"status": "success", "message": "Payment verified and order updated"}

@router.post("/webhook")
async def payment_webhook(request: Request):
    payload = await request.body()
    signature = request.headers.get('X-Razorpay-Signature', '')
    
    webhook_secret = os.environ.get("RAZORPAY_WEBHOOK_SECRET", "")
    
    if webhook_secret:
        try:
            razorpay_client.utility.verify_webhook_signature(
                payload.decode(),
                signature,
                webhook_secret
            )
        except:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Webhook signature verification failed"
            )
    
    return {"status": "received"}
