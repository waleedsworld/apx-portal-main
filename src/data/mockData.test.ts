import { describe, it, expect } from 'vitest';
import {
    getJobById,
    getJobByToken,
    getUserByEmail,
    getJobs,
    updateJobStatus,
    assignContractorToJob,
    updateJobMaterialStatus,
    updateJobField,
    createDispute,
    resolveDispute,
    createEstimate,
    addLead,
    disputes,
    estimates,
    leads,
} from './mockData';

describe('mockData lookups', () => {
    it('finds a job by id', () => {
        const job = getJobById(101);
        expect(job).toBeDefined();
        expect(job?.id).toBe(101);
    });

    it('returns undefined for an unknown job id', () => {
        expect(getJobById(999999)).toBeUndefined();
    });

    it('finds a job by its magic token', () => {
        expect(getJobByToken('mock-token-123')?.id).toBe(101);
    });

    it('returns undefined for an unknown token', () => {
        expect(getJobByToken('not-a-real-token')).toBeUndefined();
    });

    it('finds a user by email', () => {
        expect(getUserByEmail('alice@apex.com')?.email).toBe('alice@apex.com');
    });

    it('returns undefined for an unknown email', () => {
        expect(getUserByEmail('ghost@nowhere.com')).toBeUndefined();
    });

    it('exposes the jobs array', () => {
        expect(Array.isArray(getJobs())).toBe(true);
        expect(getJobs().length).toBeGreaterThan(0);
    });
});

describe('job mutations', () => {
    it('updates a job status', () => {
        updateJobStatus(101, 'Complete');
        expect(getJobById(101)?.status).toBe('Complete');
    });

    it('assigning a contractor also flips the job to InProgress', () => {
        assignContractorToJob(102, 7);
        const job = getJobById(102);
        expect(job?.assignedContractorId).toBe(7);
        expect(job?.status).toBe('InProgress');
    });

    it('updates material status', () => {
        updateJobMaterialStatus(103, 'FM Verified');
        expect(getJobById(103)?.materialStatus).toBe('FM Verified');
    });

    it('updates an arbitrary field', () => {
        updateJobField(101, 'gateCode', '#9999');
        expect(getJobById(101)?.gateCode).toBe('#9999');
    });

    it('silently ignores mutations on an unknown job', () => {
        expect(() => updateJobStatus(999999, 'Paid')).not.toThrow();
    });
});

describe('createDispute severity classification', () => {
    it('marks mold/refund descriptions as severe', () => {
        const d = createDispute(101, 'customer', 'Bad', 'There is mold in the wall');
        expect(d.severity).toBe('severe');
        expect(getJobById(101)?.disputeId).toBe(d.id);
    });

    it('marks damage/wrong descriptions as medium', () => {
        const d = createDispute(102, 'fm', 'Issue', 'The wrong tile was delivered');
        expect(d.severity).toBe('medium');
    });

    it('defaults to minor otherwise', () => {
        const d = createDispute(103, 'contractor', 'Note', 'Running a little late today');
        expect(d.severity).toBe('minor');
    });

    it('appends the dispute to the disputes array', () => {
        const before = disputes.length;
        createDispute(104, 'customer', 'Extra', 'general question');
        expect(disputes.length).toBe(before + 1);
    });
});

describe('resolveDispute', () => {
    it('marks a dispute resolved and stores the resolution text', () => {
        const d = createDispute(101, 'fm', 'Temp', 'temporary dispute');
        resolveDispute(d.id, 'Handled by FM');
        const resolved = disputes.find((x) => x.id === d.id);
        expect(resolved?.status).toBe('Resolved');
        expect(resolved?.resolution).toBe('Handled by FM');
    });
});

describe('createEstimate', () => {
    it('sums material and labor line items into a total price', () => {
        const before = estimates.length;
        const est = createEstimate(101, [
            { description: 'Paint', category: 'Material', quantity: 2, rate: 25, total: 50 },
            { description: 'Labor', category: 'Labor', quantity: 4, rate: 65, total: 260 },
        ]);
        expect(est.materialEstimate).toBe(50);
        expect(est.hours).toBe(4);
        expect(est.laborRate).toBe(65);
        expect(est.price).toBe(310);
        expect(estimates.length).toBe(before + 1);
    });

    it('uses a default labor rate of 65 when there are no labor hours', () => {
        const est = createEstimate(101, [
            { description: 'Widget', category: 'Material', quantity: 1, rate: 10, total: 10 },
        ]);
        expect(est.hours).toBe(0);
        expect(est.laborRate).toBe(65);
    });
});

describe('addLead', () => {
    it('assigns an incrementing id and a date, prepending the lead', () => {
        const before = leads.length;
        const lead = addLead({
            name: 'New Prospect',
            stage: 'New',
            property: '1 Test Ave',
            source: 'Manual',
        });
        expect(lead.id).toBeGreaterThan(0);
        expect(lead.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(leads.length).toBe(before + 1);
        expect(leads[0].id).toBe(lead.id);
    });
});
