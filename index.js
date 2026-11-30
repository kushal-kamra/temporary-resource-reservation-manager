class ReservationManager {
    constructor(ttlMs, clock = () => Date.now()) {
        this.reservations = new Map();
        this.clock = clock;
        this.ttlMs = ttlMs;
    }

    reserve(resourceId, ownerId) {
        const now = this.clock();

        const reservation = this._getActiveReservation(resourceId, now);

        if (reservation && reservation.ownerId !== ownerId) return false;

        this.reservations.set(resourceId, {
            expiryAt: now + this.ttlMs,
            ownerId
        })

        return true;
    }

    release(resourceId, ownerId) {
        const now = this.clock();

        const reservation = this._getActiveReservation(resourceId, now);

        if (!reservation) return false;
        if (reservation.ownerId !== ownerId) return false;

        this.reservations.delete(resourceId);

        return true;
    }

    isReserved(resourceId) {
        const now = this.clock();

        const reservation = this._getActiveReservation(resourceId, now);

        if (!reservation) return false;

        return true;
    }

    _getActiveReservation(resourceId, now) {
        const reservation = this.reservations.get(resourceId);

        return (reservation && reservation.expiryAt > now) ? reservation : null;
    }
}