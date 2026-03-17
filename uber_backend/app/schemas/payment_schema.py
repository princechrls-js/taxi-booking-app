from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from enum import Enum

class PaymentStatus(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"
    REFUNDED = "refunded"

class PaymentMethod(str, Enum):
    CARD = "card"
    CASH = "cash"
    WALLET = "wallet"

class PaymentProcessRequest(BaseModel):
    ride_id: str
    amount: float
    payment_method: PaymentMethod
    payment_token: Optional[str] = None # Strip token or similar

class PaymentResponse(BaseModel):
    id: str
    ride_id: str
    rider_id: str
    amount: float
    status: PaymentStatus
    payment_method: PaymentMethod
    created_at: datetime
    
    class Config:
        from_attributes = True
