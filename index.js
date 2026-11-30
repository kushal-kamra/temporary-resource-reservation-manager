class MinHeap {
    constructor() {
        this.heap = []
    }

    getParentIndex(i) {
        return Math.floor((i - 1) / 2);
    }

    getLeftChildIndex(i) {
        return (i * 2) + 1;
    }

    getRightChildIndex(i) {
        return (i * 2) + 2;
    }

    swap(i, j) {
        [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
    }

    bubbleUp(index) {
        while (index > 0) {
            let parentIndex = this.getParentIndex(index);

            if (this.heap[index].expiryAt < this.heap[parentIndex].expiryAt) {
                this.swap(index, parentIndex);

                index = parentIndex;
            } else {
                break;
            }
        }
    }

    insert(entry) {
        this.heap.push(entry);

        this.heap.bubbleUp(this.heap.length - 1);
    }

    bubbleDown(index) {
        while (this.getLeftChildIndex(index) < (this.heap.length - 1)) {
            let leftChildIndex = this.getLeftChildIndex(index);
            let rightChildIndex = this.getRightChildIndex(index);

            let smallerChildIndex = leftChildIndex;

            if (rightChildIndex < this.heap.length && this.heap[rightChildIndex].expiryAt < this.heap[leftChildIndex].expiryAt) {
                smallerChildIndex = rightChildIndex;
            }

            if (this.heap[index].expiryAt < this.heap[smallerChildIndex].expiryAt) {
                break;
            }

            this.swap(index, smallerChildIndex);

            index = smallerChildIndex;
        }
    }

    extractMin() {
        if (this.heap.length === 0) return null;
        if (this.heap.length === 1) return this.heap.pop();

        let minValue = this.heap[0];

        this.heap[0] = this.heap.pop();

        this.bubbleDown(0);

        return minValue;
    }

    peek() {
        return this.heap.length === 0 ? null : this.heap[0];
    }
}

class ReservationManager {
    constructor(ttlMs, clock = () => Date.now()) {
        this.reservations = new Map();
        this.resMinHeap = new MinHeap();
        this.clock = clock;
        this.ttlMs = ttlMs;
        this.version = 0;
    }

    reserve(resourceId, ownerId) {
        const now = this.clock();
        const expiryAt = now + this.ttlMs;
        const current_verion = this.version++;

        const reservation = this._getActiveReservation(resourceId, now);

        if (reservation && reservation.ownerId !== ownerId) return false;

        this.reservations.set(resourceId, {
            expiryAt,
            ownerId,
            version: current_verion
        })

        this.reservations.resMinHeap.insert({
            resourceId,
            expiryAt,
            version: current_verion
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
    
    _removeExpiredReservation(resourceId) {
        this.reservations.delete(resourceId);
    }

    _cleanupExpired(now) {
        let minExpiredAt = this.reservations.resMinHeap.peek();

        while (minExpiredAt.expiryAt <= now) {
            this.reservations.resMinHeap.extractMin();

            if (minExpiredAt.version === this.reservations.get(minExpiredAt.resourceId.version)) {
                this.reservations.delete(resourceId);
            }

            minExpiredAt = this.reservations.resMinHeap.peek();
        }
    }

    _getActiveReservation(resourceId, now) {

        this._cleanupExpired(now);

        const reservation = this.reservations.get(resourceId);

        if (!reservation) return null;

        if (reservation.expiryAt <= now) {
            this._removeExpiredReservation(resourceId);

            return null;
        } 
        
        return reservation;
    }
}