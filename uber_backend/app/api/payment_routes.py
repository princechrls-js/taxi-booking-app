from fastapi import APIRouter, Depends, Request
from app.schemas.payment_schema import PaymentProcessRequest, PaymentResponse, PaymentStatus
from app.repositories.payment_repository import PaymentRepository
from app.core.exceptions import UnauthorizedException, BadRequestException
from app.repositories.ride_repository import RideRepository
from app.core.deps import get_current_user
from app.core.settings import settings
import stripe

stripe.api_key = settings.STRIPE_SECRET_KEY

router = APIRouter()


@router.post("/create-intent")
def create_payment_intent(payment_request: PaymentProcessRequest, current_user=Depends(get_current_user)):
    """
    Creates a Stripe PaymentIntent and returns the client_secret
    so the frontend can confirm payment via the Stripe SDK.
    """
    ride = RideRepository.get_ride_by_id(payment_request.ride_id)
    if not ride:
        raise BadRequestException("Ride not found")

    if ride["rider_id"] != current_user["id"]:
        raise UnauthorizedException("You can only pay for your own rides")

    try:
        # Stripe amounts are in cents
        amount_cents = int(payment_request.amount * 100)

        intent = stripe.PaymentIntent.create(
            amount=amount_cents,
            currency="usd",
            metadata={
                "ride_id": payment_request.ride_id,
                "rider_id": current_user["id"],
            },
        )

        # Create a pending payment record in our DB
        payment_payload = {
            "ride_id": payment_request.ride_id,
            "rider_id": current_user["id"],
            "amount": payment_request.amount,
            "status": PaymentStatus.PENDING.value,
            "payment_method": payment_request.payment_method.value,
            "stripe_payment_intent_id": intent.id,
        }
        try:
            PaymentRepository.create_payment(payment_payload)
        except Exception as e:
            from app.utils.logger import logger
            logger.error(f"Failed to create payment record: {e}")
            raise BadRequestException(f"Failed to create payment record. Ensure 'stripe_payment_intent_id' column exists in 'payments' table. Error: {str(e)}")

        return {
            "client_secret": intent.client_secret,
            "payment_intent_id": intent.id,
        }
    except stripe.error.StripeError as e:
        raise BadRequestException(f"Stripe error: {str(e)}")


@router.post("/confirm/{payment_intent_id}")
def confirm_payment(payment_intent_id: str, current_user=Depends(get_current_user)):
    """
    Called after the frontend confirms payment via Stripe SDK.
    Verifies the PaymentIntent status and updates our DB record.
    """
    try:
        intent = stripe.PaymentIntent.retrieve(payment_intent_id)
    except stripe.error.StripeError as e:
        raise BadRequestException(f"Could not retrieve payment intent: {str(e)}")

    # Find our payment record
    payments = PaymentRepository.get_payments_by_stripe_intent(payment_intent_id)
    if not payments:
        raise BadRequestException("Payment record not found")
    
    payment = payments[0]

    if payment["rider_id"] != current_user["id"]:
        raise UnauthorizedException("You can only confirm your own payments")

    if intent.status == "succeeded":
        updated = PaymentRepository.update_payment_status(payment["id"], PaymentStatus.COMPLETED.value)
        return PaymentResponse(**updated)
    else:
        PaymentRepository.update_payment_status(payment["id"], PaymentStatus.FAILED.value)
        raise BadRequestException(f"Payment not succeeded. Status: {intent.status}")


@router.post("/process", response_model=PaymentResponse)
def process_payment(payment_request: PaymentProcessRequest, current_user=Depends(get_current_user)):
    """
    Legacy endpoint: for cash payments or fallback when Stripe is not configured.
    """
    ride = RideRepository.get_ride_by_id(payment_request.ride_id)
    if not ride:
        raise BadRequestException("Ride not found")
        
    if ride["rider_id"] != current_user["id"]:
        raise UnauthorizedException("You can only pay for your own rides")

    payment_payload = {
        "ride_id": payment_request.ride_id,
        "rider_id": current_user["id"],
        "amount": payment_request.amount,
        "status": PaymentStatus.COMPLETED.value,
        "payment_method": payment_request.payment_method.value
    }
    
    created_payment = PaymentRepository.create_payment(payment_payload)
    return PaymentResponse(**created_payment)
