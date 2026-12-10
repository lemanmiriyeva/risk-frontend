export const API_URL = process.env.NEXT_PUBLIC_API_URL

export const DJANGO_API_ENDPOINTS = {
    AUTHENTICATION: {
        USER: API_URL + "/api/authentication/user/",
        USER_LIST: API_URL + "/api/authentication/user/list/",
        TOKEN: API_URL + "/api/authentication/token/",
        REFRESH: API_URL + "/api/authentication/token/refresh/",
        LOGOUT: API_URL + "/api/authentication/user/logout/",
        REQUEST_RESET: API_URL + "/api/authentication/user/request-password-reset/",
        RESET: API_URL + "/api/authentication/user/password-reset/",
        DEPARTMENTS: API_URL + "/api/authentication/departments/",
        TWO_FA_SETUP: API_URL + "/api/authentication/2fa/setup/",
        TWO_FA_VERIFY: API_URL + "/api/authentication/2fa/verify/",
        TWO_FA_REQUEST_RESET: API_URL + "/api/authentication/2fa/request-reset/",
        TWO_FA_RESET_CONFIRM: API_URL + "/api/authentication/2fa/reset-confirm/",
        ROLES: API_URL + "/api/authentication/roles/",
    },
    RISK: {
        LIST: API_URL + "/api/risk/",
        DETAIL: API_URL + "/api/risk/",
        LOGS: API_URL + "/api/risk/logs/",
        EXPORT_LOG: API_URL + "/api/risk/export-log/",
        CONFIG: API_URL + "/api/risk/config/",
        TEMPLATE: API_URL + "/api/risk/template/",
        IMPORT: API_URL + "/api/risk/import/",
    },

    // RCSA - bütün sorğular app/api/rcsa/[...path] proxy-si ilə
    RCSA: {
        BASE: API_URL + "/api/rcsa/",
    },

    ACTIVITY_LOGS: {
        LIST: API_URL + "/api/activity-logs/",
    },

    CORE: {
        MODULES: API_URL + "/api/modules/",
        STATUS: API_URL + "/api/status/",
        CHECK_MODULE_ACCESS: API_URL + '/api/check-module-access/',
        ORG_MODULE_ACCESS: API_URL + "/api/organization/module-access/",
        MODULE_ORG_ACCESS: API_URL + "/api/modules/organization-access/",
    },

    ORGANIZATION: {
        LIST: API_URL + "/api/authentication/organizations/",
        USERS: API_URL + "/api/authentication/organization/users/",
        DEPARTMENTS: API_URL + "/api/authentication/organization/departments/",
        ROLES: API_URL + "/api/authentication/organization/roles/",
    },
    INVENTORY: {
        LIST: API_URL + "/api/inventory/",
        DETAIL: API_URL + "/api/inventory/",
        SEARCH_PERSONS: API_URL + "/api/inventory/owners/persons/",
        SEARCH_DEPARTMENTS: API_URL + "/api/inventory/owners/departments/",
    },
    ATTENDANCE_PERMISSIONS: {
        LIST: API_URL + "/api/attendance-permissions/",
        REVIEW: API_URL + "/api/attendance-permissions/",
        CONFIG: API_URL + "/api/attendance-permissions/config/",
        CONFIG_USERS: API_URL + "/api/attendance-permissions/config/users/",
        CONFIG_DEPARTMENT: (id) =>API_URL + `/api/attendance-permissions/config/departments/${id}/`,

        LEAVE_PERIODS: API_URL + "/api/attendance-permissions/my-leave-periods/",
        LEAVE_PERIOD_DETAIL: (id) => API_URL + `/api/attendance-permissions/my-leave-periods/${id}/`,
        LEAVE_ELIGIBILITY: API_URL + "/api/attendance-permissions/my-leave-periods/eligibility/",
    },
    NOTIFICATIONS: {
        LIST: API_URL + "/api/notifications/",
        UNREAD_COUNT: API_URL + "/api/notifications/unread-count/",
        MARK_READ: API_URL + "/api/notifications/",
        MARK_ALL_READ: API_URL + "/api/notifications/mark-all-read/",
    },
    OPERATIONS: {
        LIST: API_URL + "/api/operations/",
        DETAIL: API_URL + "/api/operations/",
        REVIEW: API_URL + "/api/operations/",
    },

    BULLETIN: {
        DASHBOARD: API_URL + "/api/bulletin/dashboard/",
        BIRTHDAYS: API_URL + "/api/bulletin/birthdays/",
        PERMISSIONS: API_URL + "/api/bulletin/permissions/",
        CATEGORIES: API_URL + "/api/bulletin/categories/",
        CATEGORY_DETAIL: (id) => API_URL + `/api/bulletin/categories/${id}/`,
        CIRCULARS: API_URL + "/api/bulletin/circulars/",
        CIRCULAR_DETAIL: (id) => API_URL + `/api/bulletin/circulars/${id}/`,
        NEWS: API_URL + "/api/bulletin/news/",
        NEWS_DETAIL: (id) => API_URL + `/api/bulletin/news/${id}/`,
    },

    // Təlimlər modulu - bütün sorğular app/api/trainings/[...path] proxy-si
    // vasitəsilə bu prefiksə ötürülür.
    TRAININGS: {
        BASE: API_URL + "/api/trainings/",
    },

    // Müraciətlər (ticket sistemi) - bütün sorğular app/api/tickets/[...path] proxy-si
    // vasitəsilə bu prefiksə ötürülür.
    TICKETS: {
        BASE: API_URL + "/api/tickets/",
    },

    // Təqvim və ana səhifə lenti - bütün sorğular app/api/agenda/[[...path]] proxy-si ilə
    AGENDA: {
        BASE: API_URL + "/api/agenda/",
    },

    STRUCTURE: {
        BASE: API_URL + "/api/structure/",
    },

    // Gündəlik yemək menyusu - bütün sorğular app/api/meals/[...path] proxy-si ilə
    MEALS: {
        BASE: API_URL + "/api/meals/",
    },

}

export const NEXT_API_ENDPOINTS = {
    AUTHENTICATION: {
        USER: 'auth/user/',
        USER_LIST: 'auth/users/',
        SIGNIN: 'auth/signin/',
        SIGNOUT: 'auth/signout/',
        REQUEST_RESET: 'auth/request-password-reset/',
        RESET: 'auth/password-reset/',
        DEPARTMENTS: 'auth/departments/',
        TWO_FA_SETUP: "auth/2fa-setup/",
        TWO_FA_VERIFY: "auth/2fa-verify/",
        TWO_FA_REQUEST_RESET: "auth/2fa-request-reset/",
        TWO_FA_RESET_CONFIRM: "auth/2fa-reset-confirm/",
        ROLES: 'auth/roles/',
    },
    RISK: {
        LIST: "risk/",
        DETAIL: "risk/",
        LOGS: "risk/logs/",
        EXPORT_LOG: 'risk/export-log/',
        CONFIG: "risk/config/",
        TEMPLATE: "risk/template/",
        IMPORT: "risk/import/",

    },

    RCSA: {
        ME: "rcsa/me/",
        RISKS: "rcsa/risks/",
        OWNERS: "rcsa/owners/",
        CONTROLS: "rcsa/controls/",
        CONTROL: (id) => `rcsa/controls/${id}/`,
        CONTROL_RISKS: (id) => `rcsa/controls/${id}/risks/`,
        CAMPAIGNS: "rcsa/campaigns/",
        CAMPAIGN: (id) => `rcsa/campaigns/${id}/`,
        CAMPAIGN_CLOSE: (id) => `rcsa/campaigns/${id}/close/`,
        CAMPAIGN_ASSESSMENTS: (id) => `rcsa/campaigns/${id}/assessments/`,
        CAMPAIGN_RISKS: (id) => `rcsa/campaigns/${id}/risks/`,
        ASSESSMENT: (id) => `rcsa/assessments/${id}/`,
        ASSESSMENT_SUBMIT: (id) => `rcsa/assessments/${id}/submit/`,
        ASSESSMENT_VALIDATE: (id) => `rcsa/assessments/${id}/validate/`,
        ASSESSMENT_EVIDENCE: (id) => `rcsa/assessments/${id}/evidence/`,
        EVIDENCE: (id) => `rcsa/evidence/${id}/`,
        EVIDENCE_DOWNLOAD: (id) => `rcsa/evidence/${id}/download/`,
        SNAPSHOT_EXPERT: (id) => `rcsa/snapshots/${id}/expert/`,
        TEMPLATE: "rcsa/template/",
        IMPORT: "rcsa/import/",
    },

    ACTIVITY_LOGS: {
        LIST: "activity-logs/",
    },

    CORE: {
        MODULES: "modules/",
        STATUS: "status/",
        CHECK_MODULE_ACCESS: 'check-module-access/',
        ORG_MODULE_ACCESS: "organization/module-access/",
        MODULE_ORG_ACCESS: "modules/organization-access/",
    },

    ORGANIZATION: {
        LIST: "organization/list/",
        USERS: "organization/users/",
        DEPARTMENTS: "organization/departments/",
        ROLES: "organization/roles/",
    },

    INVENTORY: {
        LIST: "inventory/",
        DETAIL: "inventory/",
        SEARCH_PERSONS: "inventory/owners/persons/",
        SEARCH_DEPARTMENTS: "inventory/owners/departments/",
    },
    ATTENDANCE_PERMISSIONS: {
        LIST: "attendance-permissions/",
        REVIEW: "attendance-permissions/",
        CONFIG: "attendance-permissions/config/",
        CONFIG_USERS: "attendance-permissions/config/users/",
        CONFIG_DEPARTMENT: (id) =>
            `/attendance-permissions/config/departments/${id}/`,

        LEAVE_PERIODS: "attendance-permissions/leave-periods/",
        LEAVE_PERIOD_DETAIL: (id) => `attendance-permissions/leave-periods/${id}/`,
        LEAVE_ELIGIBILITY: "attendance-permissions/leave-periods/eligibility/",
    },
    NOTIFICATIONS: {
        LIST: "notifications/",
        UNREAD_COUNT: "notifications/unread-count/",
        MARK_READ: "notifications/",
        MARK_ALL_READ: "notifications/mark-all-read/",
    },
    OPERATIONS: {
        LIST: "operations/",
        DETAIL: "operations/",
        REVIEW: "operations/",
    },

    BULLETIN: {
        DASHBOARD: "bulletin/dashboard/",
        BIRTHDAYS: "bulletin/birthdays/",
        PERMISSIONS: "bulletin/permissions/",
        CATEGORIES: "bulletin/categories/",
        CATEGORY_DETAIL: (id) => `bulletin/categories/${id}/`,
        CIRCULARS: "bulletin/circulars/",
        CIRCULAR_DETAIL: (id) => `bulletin/circulars/${id}/`,
        NEWS: "bulletin/news/",
        NEWS_DETAIL: (id) => `bulletin/news/${id}/`,
    },

    TRAININGS: {
        PERMISSIONS: "trainings/permissions/",
        MATERIALS: "trainings/materials/",
        MATERIAL_DETAIL: (id) => `trainings/materials/${id}/`,
        START: (id) => `trainings/materials/${id}/start/`,
        PROGRESS: (id) => `trainings/materials/${id}/progress/`,
        COMPLETE: (id) => `trainings/materials/${id}/complete/`,
        QUIZ: (id) => `trainings/materials/${id}/quiz/`,
        QUIZ_SUBMIT: (id) => `trainings/materials/${id}/quiz/submit/`,
        FEEDBACK: (id) => `trainings/materials/${id}/feedback/`,

        STATS_SUMMARY: "trainings/statistics/summary/",
        STATS_VIEWS: "trainings/statistics/views/",
        STATS_VIEW_DETAIL: (id) => `trainings/statistics/views/${id}/`,
        STATS_NOT_STARTED: "trainings/statistics/views/not-started/",
        STATS_QUIZ: "trainings/statistics/quiz-results/",
        STATS_QUIZ_DETAIL: (id) => `trainings/statistics/quiz-results/${id}/`,
        STATS_FEEDBACK: "trainings/statistics/feedback/",
        STATS_FEEDBACK_DETAIL: (id) => `trainings/statistics/feedback/${id}/`,
        STATS_EXPORT: "trainings/statistics/export/",
    },

    STRUCTURE: {
        LIST: "structure/",
    },

    MEALS: {
        WEEK: "meals/week/",
        RESPOND_MANY: "meals/respond/",
        DAYS: "meals/days/",
        DAY: (id) => `meals/days/${id}/`,
        DAY_RESPONSE: (id) => `meals/days/${id}/response/`,
        DAY_COMMENTS: (id) => `meals/days/${id}/comments/`,
        DAY_COPY: (id) => `meals/days/${id}/copy/`,
        COMMENT: (id) => `meals/comments/${id}/`,
        REPORT: "meals/admin/report/",
        REPORT_EXPORT: "meals/admin/report/export/",
        TEMPLATE: "meals/admin/template/",
        IMPORT: "meals/admin/import/",
    },

    AGENDA: {
        CALENDAR: "agenda/calendar/",
        FEED: "agenda/feed/",
        ENTRIES: "agenda/entries/",
        ENTRY_DETAIL: (id) => `agenda/entries/${id}/`,
    },

    TICKETS: {
        LIST: "tickets/",
        META: "tickets/meta/",
        USERS: "tickets/users/",
        STATS: "tickets/stats/",
        CATEGORIES: "tickets/categories/",
        CATEGORY_DETAIL: (id) => `tickets/categories/${id}/`,
        DETAIL: (id) => `tickets/${id}/`,
        STATUS: (id) => `tickets/${id}/status/`,
        DEPARTMENTS: (id) => `tickets/${id}/departments/`,
        DEPARTMENT_STATUS: (id) => `tickets/${id}/department-status/`,
        ASSIGNEE: (id) => `tickets/${id}/assignee/`,
        TAKE: (id) => `tickets/${id}/take/`,
        ASSIGNEES: (id) => `tickets/${id}/assignees/`,
        RELEASE: (id) => `tickets/${id}/release/`,
        ASSIGNEE_STATUS: (id) => `tickets/${id}/assignee-status/`,
        COMMENTS: (id) => `tickets/${id}/comments/`,
        ATTACHMENTS: (id) => `tickets/${id}/attachments/`,
        WATCH: (id) => `tickets/${id}/watch/`,
        UNWATCH: (id) => `tickets/${id}/unwatch/`,
        WATCHERS: (id) => `tickets/${id}/watchers/`,
        RATE: (id) => `tickets/${id}/rate/`,
    },

}