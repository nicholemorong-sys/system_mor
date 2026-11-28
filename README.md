# ISKOLAR MARSU

A responsive scholarship application and monitoring prototype built with HTML, CSS, and vanilla JavaScript. No build step, server, or external database is required.

## Run locally

Open `index.html` in a browser or serve this folder with a static web server. The prototype stores sessions, applications, uploaded files, profiles, scholarships, announcements, and payout schedules in browser `localStorage`.

For student sign-in, enter any Student ID format and any password. Student IDs are not validated against a format or student register. For Admin / Staff sign-in, enter any email and password.

## Student features

- Browse scholarships and review their requirements.
- Complete an application checklist and validate contact numbers as exactly 11 digits.
- Upload multiple requirement documents and event photos, with eye-icon previews.
- Review application details and attachments, return to edit, then submit. Submission creates a local record with `Pending` status.
- Track application status and view the rejection reason when applicable.
- Manage profile details and view payout schedules.

## Admin / Staff features

- View the full applicant list and search applicants by Student ID only.
- Change application status to `Pending`, `Approved`, or `Rejected`. Rejection opens a required reason popup.
- Export applicant records and generate/export active scholarship reports.
- Manage payout schedules and view payout history.
- Maintain scholarship listings, announcements, and prototype student account records.

## Pages

- `index.html` – landing page
- `student-login.html` / `admin-login.html` – student and staff sign-in
- `student-dashboard.html`, `scholarships.html`, `application.html`, `tracking.html`, `profile.html`, `announcements.html`, `payouts.html` – student portal
- `admin-dashboard.html`, `admin-payouts.html`, `admin-reports.html` – staff workspace

## Notes

- Data is browser-local and specific to the browser profile. Clearing site data removes the prototype records.
- Browser storage has size limits; this prototype is not suitable for real applicant documents or production use.
- Use the included MarSU seal image at `marsu_logo.png`. Styling uses the MarSU maroon-and-gold palette.
