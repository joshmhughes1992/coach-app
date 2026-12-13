# Coach App Roadmap

## G1.0 Governance Realignment

Summary:
Bring the repository into alignment with the Development Playbook, establish documentation ownership and prepare the project for resumed development.

### G1.1 Documentation Foundation
- complete
### G1.2 Decision Log Migration
- complete
### G1.3 Project Handover Foundation
- complete
### G1.4 Release Governance
- complete
### G1.5 Roadmap Rebuild
- complete
### G1.6 Repository Instruction Alignment
- complete
### G1.7 Repository State Verification
- complete
### G1.8 RoadmapData Audit
- complete
### G1.9 Read-Only Alignment Audit
- complete
Release Outcome:
Coach App governance aligned with current development standards.

- staring baseline: 538
- credits used: 9
- end total: 547

## V0.1.0 Foundation

Summary:
Create a stable technical foundation, repository structure, environment configuration, database foundation and development workflow.

### V0.1.1 Foundation Audit
Review repository structure and identify missing prerequisites.
- complete

### V0.1.2 Foundation Architecture
Establish the core application architecture and development patterns.
- complete

### V0.1.3 Database & Environment Foundation
Configure development infrastructure and core data services.
- partial completion

### V0.1.4 Development Workflow
Establish validation, release and repository working practices.
- complete

### V0.1.5 Foundation Validation
Verify the platform foundation behaves correctly under normal use.
- complete subject to build confirmation
Status Note:
Validation executed.

Evidence:
- npm test passed
- 239 tests passed
- 9 test files passed
- npm run lint passed
- npm run build passed

Outstanding:
- Hosted Supabase environment verification
- Operational browser review

### V0.1.6 Foundation Checkpoint
Confirm readiness to begin authentication development.
- partial completion
Status Note:
Foundation implementation substantially complete.

Outstanding:
- Final milestone closure review
- Hosted environment verification

Release Outcome:
Stable application foundation.

## V0.2.0 Authentication

Summary:
Create secure onboarding, account management, profile routing and session handling.

### V0.2.1 Authentication Audit
Review authentication requirements and account boundaries.
- complete

### V0.2.2 Authentication Foundation
Implement account authentication and access control.
- complete

### V0.2.3 Profile Routing
Route athletes according to onboarding completion state.
- complete

### V0.2.4 Session Handling
Provide reliable session persistence and restoration.
- complete

### V0.2.5 Authentication Validation
Verify security, onboarding and account isolation.
- complete subject to hosted verification
Status Note:
Authentication validation executed.

Evidence:
- Authentication tests passing
- Routing tests passing
- Profile tests passing
- Session restoration tests passing
- Account-isolation tests passing

Outstanding:
- Hosted Supabase security verification
- RLS verification

### V0.2.6 Authentication Checkpoint
Confirm authentication is stable enough for product development.
- partial complete
Release Outcome:
Secure athlete accounts and onboarding.
Status Note:
Checkpoint under review.

Outstanding:
- Hosted authentication and RLS verification
- Formal milestone closure decision

## V0.3.0 Core Training MVP

Summary:
Deliver the first complete athlete workflow capable of logging and reviewing real training.

### V0.3.1 Dashboard MVP
Provide an initial athlete dashboard experience.

### V0.3.2 Activity Logging
Allow athletes to record completed activity and training.

### V0.3.3 Session History
Allow athletes to review previous activity and workouts.

### V0.3.4 Profile Experience
Create the initial athlete profile and account experience.

### V0.3.5 MVP Validation
Verify the complete athlete workflow functions correctly.

Status:
- Technical validation complete on 2026-12-13.
- Local browser route and responsive checks complete.
- Hosted authentication/RLS replay and authenticated browser replay remain outstanding.
- See `docs/v0.3.5-validation-report.md`.

### V0.3.6 MVP Checkpoint
Confirm the platform is usable for everyday training.

Release Outcome:
End-to-end usable athlete platform.

## V0.4.0 Historical Performance & Records

Summary:
Allow athletes to record and review previous achievements, training history and personal records.

### V0.4.1 Historical Performance Foundation
Create the core model for historical athlete performance.

### V0.4.2 Historical Activity Entry
Allow historical activities and achievements to be entered manually.

### V0.4.3 Historical Date Precision
Support exact, month-only and year-only historical dates.

### V0.4.4 Result Confidence & Verification
Record whether historical results are exact, estimated or verified.

### V0.4.5 Personal Records Foundation
Create the foundation for preserving personal records.

### V0.4.6 Performance History
Display an athlete's historical performance timeline.

### V0.4.7 Historical Validation
Verify accuracy of historical data and records.

### V0.4.8 Historical Records Checkpoint
Confirm historical performance support is reliable and complete.

Status:
- V0.4.1–V0.4.6 implemented.
- V0.4.7 technical validation complete.
- V0.4.8 checkpoint complete, subject to documented remaining hosted/authenticated review risks.

Release Outcome:
Complete historical-performance capability.

## V0.5.0 Personal Alpha

Summary:
Begin genuine real-world platform use by the founder.

### V0.5.1 Personal Alpha Launch
Start using the platform as the primary personal training system.

### V0.5.2 Founder Daily Use
Record real training through normal day-to-day activity.

### V0.5.3 Workflow Friction Review
Identify usability issues encountered during actual training.

Output:
- Review findings may be recorded in docs/ux-backlog.md

### V0.5.4 Personal Alpha Refinement
Resolve the most significant real-world friction points.

Inputs:
- Prioritised findings from docs/ux-backlog.md

### V0.5.5 Data Reliability Review
Review whether activity and records remain trustworthy.

### V0.5.6 Personal Alpha Checkpoint
Confirm the platform supports sustained founder use.

Release Outcome:
Founder-used platform validated through genuine training.

## V0.6.0 Training Planning

Summary:
Allow athletes to plan future activity and compare planned and completed training.

### V0.6.1 Planned Session Foundation
Create the underlying structure for future planned training.

### V0.6.2 Future Activity Scheduling
Allow athletes to schedule activities for future dates.

### V0.6.3 Session Calendar
Provide calendar-based visibility of planned activity.

### V0.6.4 Planned vs Completed Review
Compare completed activity to the original training plan.

### V0.6.5 Recurring Sessions
Allow planned sessions to repeat using recurrence rules.

### V0.6.6 Training Blocks
Support grouping sessions into structured training phases.

### V0.6.7 Program Templates
Allow commonly used plans to be saved and reused.

### V0.6.8 Validation
Verify planning and recurrence behaviour remains reliable.

### V0.6.9 Checkpoint
Confirm the planning experience is practical and stable.

Release Outcome:
Structured training planning system.

## V0.7.0 Strength Tracking

Summary:
Create reliable strength tracking, records, targets and progression visibility.

### V0.7.1 Tracked Lifts
Allow athletes to choose exercises they wish to monitor.

### V0.7.2 Strength Records
Detect and preserve strength personal records.

### V0.7.3 Targets
Allow athletes to define performance targets.

### V0.7.4 Progress Tracking
Display progress toward records and active targets.

### V0.7.5 Validation
Verify calculations and records remain accurate.

### V0.7.6 Checkpoint
Confirm the strength tracking system is reliable.

Release Outcome:
Reliable strength-progress visibility.

## V0.8.0 Goals, Multi-Activity & Analytics

Summary:
Expand beyond strength into a complete multi-activity athlete platform with goals, records and reporting.

### V0.8.1 Goal Framework
Create a shared goal framework for multiple activity types.

### V0.8.2 Strength Goals
Support strength-specific goals and progression.

### V0.8.3 Running Goals
Support running-specific goals and progression.

### V0.8.4 Running Records
Track running-specific personal records.

### V0.8.5 Running Performance History
Provide historical running-performance review.

### V0.8.6 Distance Records
Track best performances over supported distances.

### V0.8.7 Pace Records
Track best pace-based performances.

### V0.8.8 Conditioning Activities
Support conditioning-focused activity recording.

### V0.8.9 Mobility Activities
Support mobility-focused activity recording.

### V0.8.10 Fitness Testing Activities
Support structured fitness-testing workflows.

### V0.8.11 Sport Practice Activities
Support sport-practice and skill-based activity logging.

### V0.8.12 Cross-Activity Records
Create records and achievements across activity types.

### V0.8.13 Analytics Foundation
Create the foundation for training analytics and reporting.

### V0.8.14 Progress Reporting
Provide athlete-facing summaries of progress and performance.

### V0.8.15 Validation
Verify goals, records and reporting remain accurate.

### V0.8.16 Checkpoint
Confirm multi-activity functionality works consistently.

Release Outcome:
Complete multi-activity athlete platform.

## V0.9.0 Release Readiness

Summary:
Prepare the platform for external users while establishing premium and coach foundations.

### V0.9.1 Reliability Hardening
Address reliability issues identified during earlier milestones.

### V0.9.2 Security Review
Review authentication, access control and ownership boundaries.

### V0.9.3 Privacy Review
Review athlete privacy protections and data handling.

### V0.9.4 Accessibility Review
Review keyboard, screen reader and responsive accessibility requirements.

### V0.9.5 Entitlement Framework
Create the foundation for capability-based access control.

### V0.9.6 Premium Capability Framework
Create the foundation for future premium athlete features.

### V0.9.7 Coach Foundation Framework
Create the underlying architecture for future coaching workflows.

### V0.9.8 Release Validation
Validate readiness across technical and operational areas.

### V0.9.9 Release Readiness Checkpoint
Confirm the platform is ready for external testing.

Release Outcome:
Feature-complete pre-release platform.

## V1.0.0 Trusted Closed Alpha

Summary:
Release the platform to trusted athletes, friends, training partners and team members for real-world testing.

### V1.0.1 Closed Alpha Launch
Provide controlled access to the first external testing group.

### V1.0.2 Feedback Collection
Capture structured feedback from trusted testers.

### V1.0.3 Usage Analysis
Review behaviour patterns and common usage workflows.

### V1.0.4 Critical Improvements
Resolve the most significant issues identified during testing.

### V1.0.5 Validation
Confirm the platform remains stable after improvements.

### V1.0.6 V1.0.0 Approval
Approve the platform for wider alpha participation.

Release Outcome:
First stable external release.

## V1.1.0 Stable Closed Alpha

Summary:
Validate repeat usage and improve stability across multiple real users.

### V1.1.1 Extended Usage
Gather evidence from ongoing real-world platform use.

### V1.1.2 Onboarding Improvements
Refine onboarding based on tester feedback.

### V1.1.3 Workflow Improvements
Improve frequently used athlete workflows.

### V1.1.4 Reliability Improvements
Resolve recurring defects identified during testing.

### V1.1.5 Validation
Confirm improvements function as intended.

### V1.1.6 Approval
Approve the platform for broader testing.

Release Outcome:
Demonstrated multi-user stability.

## V1.2.0 Closed Beta

Summary:
Expand the testing audience and validate broader use patterns before public release.

### V1.2.1 Beta Preparation
Prepare the platform and processes for broader testing.

### V1.2.2 Wider Tester Access
Expand access to a larger controlled testing group.

### V1.2.3 Feedback Processes
Establish repeatable feedback and support workflows.

### V1.2.4 Beta Validation
Verify platform stability across a wider audience.

### V1.2.5 Scope Lock Review
Review and confirm the intended release scope.

### V1.2.6 Approval
Approve progression toward release-candidate work.

Release Outcome:
Validated beta platform.

## V1.5.0 Public Release Candidate

Summary:
Complete public-release requirements and prepare the platform for launch.

### V1.5.1 Feature Freeze
Freeze feature development and focus on launch readiness.

### V1.5.2 Billing Integration
Implement subscription and payment infrastructure.

### V1.5.3 Upgrade & Downgrade Flows
Support movement between entitlement levels.

### V1.5.4 Customer Portal
Provide athlete-facing subscription management tools.

### V1.5.5 Security Validation
Confirm authentication, privacy and ownership protections.

### V1.5.6 Privacy Validation
Verify compliance with platform privacy requirements.

### V1.5.7 Accessibility Validation
Verify keyboard, screen-reader and accessibility support.

### V1.5.8 Release Candidate Validation
Complete final technical and operational validation.

### V1.5.9 Approval
Approve the release candidate for public launch.

Release Outcome:
Ready for public launch.

## V2.0.0 Public Athlete Platform

Summary:
Launch the complete multi-activity athlete platform publicly with free and premium athlete offerings.

### V2.0.1 Public Release Launch
Make the athlete platform available to the public.

### V2.0.2 Free Athlete Tier
Provide the supported free athlete experience.

### V2.0.3 Premium Athlete Tier
Provide the supported premium athlete experience.

### V2.0.4 Launch Monitoring
Monitor platform behaviour during the initial launch period.

### V2.0.5 Early Release Validation
Confirm successful operation under public usage.

Release Outcome:
Public multi-activity athlete platform release.

## V2.1.0 Platform Operations & Hardening

Summary:
Strengthen the public athlete platform using evidence gathered from real-world usage.

### V2.1.1 Monitoring
Establish visibility of operational issues and platform failures.

### V2.1.2 Reliability Improvements
Improve stability using evidence gathered from public usage.

### V2.1.3 User-Reported Accessibility
Address accessibility issues discovered by real users.

### V2.1.4 Privacy Improvements
Refine privacy controls based on real-world findings.

### V2.1.5 Security Hardening
Strengthen platform security beyond initial release requirements.

### V2.1.6 Validation
Verify platform-hardening improvements remain stable.

Release Outcome:
Hardened and operationally mature public athlete platform.

## V2.2.0 Usability Refinement

Summary:
Reduce friction and improve efficiency for everyday athlete use.

### V2.2.1 Workflow Review
Identify areas of unnecessary effort during daily use.

### V2.2.2 Session Entry Optimisation
Reduce friction during activity and workout recording.

### V2.2.3 Navigation Improvements
Improve movement between high-frequency destinations.

### V2.2.4 Mobile Improvements
Optimise the athlete experience on the platform's primary device class.

### V2.2.5 Desktop Improvements
Strengthen planning, reporting and review workflows on larger displays.

### V2.2.6 Validation
Verify usability improvements improve the athlete experience.

Release Outcome:
Streamlined athlete experience.

## V2.3.0 Training Journal

Summary:
Allow athletes to maintain private reflections alongside training and activity history.

### V2.3.1 Journal Foundation
Create the core training-journal capability.

### V2.3.2 Session Linking
Associate journal entries with sessions and activities.

### V2.3.3 Reflection History
Allow athletes to review previous journal entries.

### V2.3.4 Journal Search
Allow journal content to be located efficiently.

### V2.3.5 Validation
Verify journal storage and retrieval behaviour.

Release Outcome:
Integrated athlete journal.

## V2.4.0 Advanced Insights

Summary:
Provide richer multi-activity athlete reporting while preserving safe coaching boundaries.

### V2.4.1 Frequency Insights
Summarise participation across supported activity categories.

### V2.4.2 Volume Insights
Provide meaningful training-load analysis across supported activities.

### V2.4.3 Consistency Insights
Identify adherence and participation patterns over time.

### V2.4.4 Historical Trends
Highlight long-term progression across activities and goals.

### V2.4.5 Insight Safety Review
Ensure reporting remains factual and non-prescriptive.

### V2.4.6 Validation
Verify insight calculations and presentation accuracy.

Release Outcome:
Mature multi-activity athlete insights platform.

## V3.0.0 Youth Athlete Experience

Summary:
Create a dedicated youth-athlete experience with appropriate protections and safeguards.

### V3.0.1 Youth Athlete Audit
Review current capabilities against youth-athlete requirements.

### V3.0.2 Youth Onboarding
Create onboarding designed specifically for younger athletes.

### V3.0.3 Youth Profile Rules
Apply age-aware profile behaviour and restrictions.

### V3.0.4 Youth Goal Framework
Provide goal-setting behaviour suitable for youth athletes.

### V3.0.5 Youth Bodyweight Safeguards
Apply additional protections around bodyweight features.

### V3.0.6 Youth Readiness Safeguards
Restrict readiness and recovery features appropriately.

### V3.0.7 Youth Recommendation Rules
Enforce youth-specific recommendation behaviour.

### V3.0.8 Youth Privacy Controls
Improve privacy protections for younger users.

### V3.0.9 Guardian Visibility Review
Define any appropriate parent or guardian visibility rules.

### V3.0.10 Validation
Verify youth safeguards and user experience.

### V3.0.11 Release
Enable the dedicated youth-athlete experience.

Release Outcome:
Dedicated youth-athlete platform.

## V4.0.0 Coaching Platform Foundation

Summary:
Introduce Coach-Athlete relationships and assignment workflows.

### V4.0.1 Coach-Athlete Relationships
Create the relationship model between coaches and athletes.

### V4.0.2 Coach Permissions
Define coach capability and visibility boundaries.

### V4.0.3 Session Assignment
Allow coaches to assign activity and training sessions.

### V4.0.4 Programming Delivery
Provide delivery of coach-created programming.

### V4.0.5 Change History
Track and display assignment and programming changes.

### V4.0.6 Validation
Verify coaching workflows and permissions.

### V4.0.7 Release
Enable the coaching platform foundation.

Release Outcome:
Coach platform foundation.

## V4.1.0 Coach Programming

Summary:
Provide reusable programming workflows and training planning for coaches.

### V4.1.1 Coach Templates
Allow coaches to create reusable templates.

### V4.1.2 Program Blocks
Support structured multi-week training phases.

### V4.1.3 Athlete Assignment
Allow programs to be assigned to athletes.

### V4.1.4 Planned vs Completed Analysis
Compare athlete execution against coach programming.

### V4.1.5 Coach Reviews
Provide coach-facing athlete review workflows.

### V4.1.6 Validation
Verify programming and assignment behaviour.

Release Outcome:
Coach programming system.

## V4.2.0 Coaching Operations

Summary:
Support day-to-day coaching management and athlete oversight.

### V4.2.1 Coach Dashboard
Provide a summary of coaching activity and athlete status.

### V4.2.2 Athlete Overview
Allow coaches to review assigned athletes efficiently.

### V4.2.3 Coach Notifications
Provide important coaching workflow notifications.

### V4.2.4 Relationship Management
Allow coach-athlete relationships to be managed safely.

### V4.2.5 Permissions Review
Review and refine coaching permission boundaries.

### V4.2.6 Validation
Verify operational coaching workflows.

Release Outcome:
Operational coaching platform.

## V5.0.0 Commercial Foundation

Summary:
Expand commercial capabilities beyond athlete subscriptions.

### V5.0.1 Subscription Expansion
Support additional commercial subscription models.

### V5.0.2 Coach Commercial Model
Introduce commercial coach-platform offerings.

### V5.0.3 Capability Controls
Manage feature access through entitlement controls.

### V5.0.4 Entitlement Expansion
Extend capability management across products and roles.

### V5.0.5 Validation
Verify commercial controls function correctly.

Release Outcome:
Commercially scalable platform.

## V5.1.0 Wearables & Integrations

Summary:
Connect external activity platforms and health ecosystems.

### V5.1.1 Activity Import Framework
Create a reusable platform-integration foundation.

### V5.1.2 Garmin Integration
Import supported activity data from Garmin.

### V5.1.3 Strava Integration
Import supported activity data from Strava.

### V5.1.4 Apple Health Integration
Import supported activity data from Apple Health.

### V5.1.5 Google Fit Integration
Import supported activity data from Google Fit.

### V5.1.6 Validation
Verify imported activity data remains accurate.

Release Outcome:
Integrated athlete ecosystem.

## V6.0.0 Multi-Coach Ecosystem

Summary:
Support coaching organisations and collaborative coaching environments.

### V6.0.1 Multi-Coach Support
Allow multiple coaches to participate within one environment.

### V6.0.2 Shared Coaching Organisations
Support coaching organisations and shared ownership models.

### V6.0.3 Athlete Transfers
Allow athletes to move between coaching relationships safely.

### V6.0.4 Team Management
Provide support for team-based coaching structures.

### V6.0.5 Organisation Permissions
Define organisation-level access and permission controls.

### V6.0.6 Validation
Verify multi-coach workflows and ownership behaviour.

Release Outcome:
Scalable coaching ecosystem.