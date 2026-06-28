/** The format an influencer must produce. Also discriminates `mediaContent`. */
export enum DeliverableType {
    POST = 'POST',
    CAROUSEL = 'CAROUSEL',
    REEL = 'REEL',
    STORY = 'STORY',
    VIDEO = 'VIDEO',
}

/**
 * The *derived* deliverable status — computed from the latest submission plus the
 * deliverable's assigned/posted state. Never stored on a row.
 */
export enum DerivedDeliverableStatus {
    ASSIGNED = 'assigned',
    DRAFT = 'draft',
    IN_REVIEW = 'in_review',
    CHANGES_REQUESTED = 'changes_requested',
    APPROVED = 'approved',
    POSTED = 'posted',
}
