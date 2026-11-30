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

        this.bubbleUp(this.heap.length - 1);
    }

    bubbleDown(index) {
        while (this.getLeftChildIndex(index) < this.heap.length) {
            let leftChildIndex = this.getLeftChildIndex(index);
            let rightChildIndex = this.getRightChildIndex(index);

            let smallerChildIndex = leftChildIndex;

            if (rightChildIndex < this.heap.length && this.heap[rightChildIndex].expiryAt < this.heap[leftChildIndex].expiryAt) {
                smallerChildIndex = rightChildIndex;
            }

            if (this.heap[index].expiryAt <= this.heap[smallerChildIndex].expiryAt) {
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

        this.resMinHeap.insert({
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

        while (this.resMinHeap.peek() && this.resMinHeap.peek().expiryAt <= now) {
            const expiredReservation = this.resMinHeap.extractMin();
            const reservation = this.reservations.get(expiredReservation.resourceId);

            if (reservation && expiredReservation.version === reservation.version) {
                this.reservations.delete(expiredReservation.resourceId);
            }
        }

        if (this.resMinHeap.heap.length > 2 * this.reservations.size) {
            this._rebuildHeap(now);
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

    _rebuildHeap(now) {
        const newHeap = new MinHeap();

        for (const [resourceId, reservation] of this.reservations) {
            if (reservation.expiryAt <= now) {
                this.reservations.delete(resourceId);

                continue;
            }
            
            newHeap.insert({
                resourceId: resourceId,
                expiryAt: reservation.expiryAt,
                version: reservation.version
            })
        }

        this.resMinHeap = newHeap;
    }
}