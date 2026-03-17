from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class PaymentModel(BaseModel):
    id: str
    ride_id: str
    rider_id: str
    amount: float
    status: str = "pending"
    payment_method: str
    created_at: Optional[datetime] = None
