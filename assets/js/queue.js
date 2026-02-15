const API_BASE = 'http://localhost:5000/api/queue';
const AUTH_BASE = 'http://localhost:5000/api/auth';

class QueueManager {
    constructor() {
        this.token = localStorage.getItem('token');
        this.role = localStorage.getItem('role');
        this.dept = localStorage.getItem('dept');
    }

    async addPatient(name, age, department, urgency) {
        try {
            const res = await fetch(`${API_BASE}/add`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, age, department, urgency })
            });
            if (!res.ok) throw new Error('Failed to add patient');
            return await res.json();
        } catch (err) {
            console.error(err);
            alert('Error connecting to server');
            return null;
        }
    }

    // Get queue for a specific department (Public/Protected)
    async getQueue(department) {
        try {
            const res = await fetch(`${API_BASE}/${department}`);
            if (!res.ok) return [];
            let patients = await res.json();

            // Client-side sorting (or rely on server)
            // Critical > Stable, Age Descending, Time Ascending
            return this._sortClientside(patients);
        } catch (err) {
            console.error(err);
            return [];
        }
    }

    // Get ALL queues (for Admin mainly)
    async getAllQueues() {
        try {
            if (!this.token) return {};
            const res = await fetch(`${API_BASE}`, {
                headers: { 'x-auth-token': this.token }
            });
            if (!res.ok) return {};
            const patients = await res.json();

            // Group by department
            const grouped = {};
            // Initialize known depts? Or just dynamic?
            // Let's populate dynamic
            patients.forEach(p => {
                if (!grouped[p.department]) grouped[p.department] = [];
                grouped[p.department].push(p);
            });

            // Sort each group
            for (const dept in grouped) {
                grouped[dept] = this._sortClientside(grouped[dept]);
            }
            return grouped;
        } catch (err) {
            console.error(err);
            return {};
        }
    }

    // Admin History
    async getHistory() {
        try {
            if (!this.token) return [];
            const res = await fetch(`${API_BASE}/history`, {
                headers: { 'x-auth-token': this.token }
            });
            return await res.json();
        } catch (err) {
            console.error(err);
            return [];
        }
    }

    // Patient My History
    async getMyHistory(ids) {
        try {
            const res = await fetch(`${API_BASE}/my-history`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids })
            });
            return await res.json();
        } catch (err) {
            console.error(err);
            return [];
        }
    }

    async callNext(department) {
        // This is complex. Usually Admin/Doctor 'Gets' the next patient from the DB.
        // Or we just update the status of the "First Waiting" patient.

        // 1. Get List
        const queue = await this.getQueue(department);
        const nextPatient = queue.find(p => p.status === 'waiting');

        if (!nextPatient) return null;

        // 2. Mark current serving as completed?
        // In the old logic, we did. In DB, we should probably do it explicitly or have the server handle it.
        // For now, let's just update the Next Patient to 'Serving'.
        // The doctor usually clicks "Finish" for the old one FIRST.

        // If we want to mimic the old "Call Next" which auto-completes the previous:
        const currentServing = queue.find(p => p.status === 'serving');
        if (currentServing) {
            await this.updateStatus(currentServing._id, 'completed');
        }

        return await this.updateStatus(nextPatient._id, 'serving');
    }

    async updateStatus(id, status) {
        try {
            const res = await fetch(`${API_BASE}/update/${id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': this.token
                },
                body: JSON.stringify({ status })
            });
            return await res.json();
        } catch (err) {
            console.error(err);
            return null;
        }
    }

    async removePatient(id) {
        try {
            await fetch(`${API_BASE}/${id}`, {
                method: 'DELETE',
                headers: { 'x-auth-token': this.token }
            });
            return true;
        } catch (err) {
            console.error(err);
            return false;
        }
    }

    async resetQueue() {
        try {
            const res = await fetch(`${API_BASE}/reset`, {
                method: 'DELETE',
                headers: { 'x-auth-token': this.token }
            });
            return res.ok;
        } catch (err) {
            console.error(err);
            return false;
        }
    }

    _sortClientside(patients) {
        return patients.sort((a, b) => {
            // 1. Urgency
            const urgencyScore = { 'Critical': 2, 'Stable': 1 };
            const scoreA = urgencyScore[a.urgency] || 1;
            const scoreB = urgencyScore[b.urgency] || 1;

            if (scoreA !== scoreB) return scoreB - scoreA;

            // 2. Age
            if (parseInt(b.age) !== parseInt(a.age)) return parseInt(b.age) - parseInt(a.age);

            // 3. Time (using MongoDB _id timestamp roughly or joinedAt)
            return new Date(a.joinedAt) - new Date(b.joinedAt);
        });
    }
}

const queueManager = new QueueManager();
