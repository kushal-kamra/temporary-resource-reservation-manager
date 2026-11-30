# temporary-resource-reservation-manager
Temporary Resource Reservation Manager

Imagine you're implementing a backend service that temporarily reserves resources.

Examples:
- A seat during checkout.
- An inventory item while a customer completes payment.
- A meeting-room slot while a booking is confirmed.
A reservation should automatically expire if it isn't confirmed or released within its TTL.
Requirements
Implement:
class ReservationManager {
    constructor(ttlMs, clock = () => Date.now()) {}

    reserve(resourceId, ownerId) {}

    release(resourceId, ownerId) {}

    isReserved(resourceId) {}
}


Expected behaviour
1. A resource can have at most one active reservation.
2. reserve(resourceId, ownerId) reserves an available resource.
3. If another owner already holds an active reservation, the reservation fails.
4. The same owner can renew their reservation, resetting its expiry time.
5. An expired reservation is treated as available.
6. release(resourceId, ownerId) releases a reservation only if the owner matches.
7. isReserved(resourceId) returns whether an active reservation exists.
8. Use the injected clock rather than calling Date.now() directly inside methods.