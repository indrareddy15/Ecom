from fastapi import APIRouter, HTTPException, status, Depends
from models import Category, CategoryCreate
from auth import get_current_admin
from database import categories_collection
from datetime import datetime, timezone
from typing import List
import uuid

router = APIRouter(prefix="/categories", tags=["Categories"])

@router.get("", response_model=List[Category])
async def get_categories():
    categories = await categories_collection.find({}, {"_id": 0}).to_list(100)
    return [Category(**c) for c in categories]

@router.post("", response_model=Category, status_code=status.HTTP_201_CREATED)
async def create_category(category_data: CategoryCreate, current_admin: dict = Depends(get_current_admin)):
    category_dict = category_data.model_dump()
    category_dict["id"] = str(uuid.uuid4())
    category_dict["created_at"] = datetime.now(timezone.utc).isoformat()
    
    await categories_collection.insert_one(category_dict)
    return Category(**category_dict)

@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_category(category_id: str, current_admin: dict = Depends(get_current_admin)):
    result = await categories_collection.delete_one({"id": category_id})
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )
